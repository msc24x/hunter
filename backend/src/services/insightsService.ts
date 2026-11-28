import Container, { Service } from 'typedi';
import config from '../config/config';
import { DatabaseProvider } from './databaseProvider';

const client = Container.get(DatabaseProvider).client();

type ResultMetricRow = {
    id: number;
    user_id: number;
    question_id: number;
    result: number;
    accepted: boolean;
    language: string;
    created_at: Date;
    evaluated_at: Date | null;
};

type SessionMetricRow = {
    user_id: number;
};

type McqResultMetricRow = {
    id: number;
    user_id: number;
    question_id: number;
    question_choices: Array<{ id: number }>;
};

type FillResultMetricRow = {
    id: number;
    user_id: number;
    question_id: number;
    submission: string | null;
};

export type InsightsScoreDistributionBucket = {
    label: string;
    count: number;
};

export type InsightsQuestion = {
    id: number;
    title: string;
    type: number;
    position: number;
    points: number;
    neg_points: number;
    participant_count: number;
    submission_count: number;
    attempt_rate: number;
    accepted_submission_count: number;
    rejected_submission_count: number;
    successful_participant_count: number;
    participant_success_rate: number;
    first_try_success_rate: number;
    average_attempts_per_participant: number;
    average_score_per_participant: number;
    positive_result_count: number;
    negative_result_count: number;
    zero_result_count: number;
    pending_evaluations: number;
    mcq?: {
        choices: Array<{
            id: number;
            text: string;
            is_correct: boolean;
            selection_count: number;
            distinct_user_count: number;
            distinct_user_percentage: number;
        }>;
    };
    fill?: {
        top_answers: Array<{
            answer: string;
            count: number;
            distinct_user_count: number;
            is_correct: boolean;
        }>;
        other_submission_count: number;
    };
    code?: {
        languages: Array<{
            language: string;
            count: number;
            distinct_user_count: number;
        }>;
    };
    long?: {
        evaluated_count: number;
        pending_count: number;
        average_evaluated_score: number;
    };
};

export type CompetitionInsights = {
    generated_at: string;
    overview: {
        started_count: number;
        participant_count: number;
        submission_count: number;
        attempted_all_questions_count: number;
        completion_rate: number;
        average_questions_attempted: number;
        average_final_score: number;
        median_final_score: number;
        pending_evaluations: number;
        first_submission_at: string | null;
        last_submission_at: string | null;
        score_distribution: InsightsScoreDistributionBucket[];
    };
    questions: InsightsQuestion[];
};

function ratio(numerator: number, denominator: number) {
    if (!denominator) return 0;
    return round(numerator / denominator);
}

function round(value: number, digits = 2) {
    const factor = Math.pow(10, digits);
    return Math.round(value * factor) / factor;
}

function median(values: number[]) {
    if (!values.length) return 0;

    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    if (sorted.length % 2) return round(sorted[middle]);

    return round((sorted[middle - 1] + sorted[middle]) / 2);
}

function buildScoreDistribution(
    scores: number[],
    totalPossiblePoints: number,
): InsightsScoreDistributionBucket[] {
    if (totalPossiblePoints <= 0) {
        return [
            {
                label: 'Negative score',
                count: scores.filter((score) => score < 0).length,
            },
            {
                label: 'Zero score',
                count: scores.filter((score) => score === 0).length,
            },
            {
                label: 'Positive score',
                count: scores.filter((score) => score > 0).length,
            },
        ];
    }

    const buckets = [
        { label: '0 pts or less', count: 0 },
        { label: '1–24% of total', count: 0 },
        { label: '25–49% of total', count: 0 },
        { label: '50–74% of total', count: 0 },
        { label: '75–99% of total', count: 0 },
        { label: '100% or more', count: 0 },
    ];

    scores.forEach((score) => {
        const scoreRatio = score / totalPossiblePoints;

        if (score <= 0) buckets[0].count++;
        else if (scoreRatio < 0.25) buckets[1].count++;
        else if (scoreRatio < 0.5) buckets[2].count++;
        else if (scoreRatio < 0.75) buckets[3].count++;
        else if (scoreRatio < 1) buckets[4].count++;
        else buckets[5].count++;
    });

    return buckets;
}

function normalizeFillAnswer(answer: string, caseSensitive: boolean) {
    const trimmed = answer.trim();
    return caseSensitive ? trimmed : trimmed.toLowerCase();
}

@Service({ global: true })
export class InsightsService {
    async getCompetitionInsights(
        competitionId: number,
    ): Promise<CompetitionInsights> {
        const questions = await client.questions.findMany({
            where: {
                competition_id: competitionId,
                deleted_at: null,
            },
            include: {
                question_choices: {
                    orderBy: { position: 'asc' },
                },
            },
            orderBy: [{ position: 'asc' }, { id: 'asc' }],
        });

        const sessions = (await client.competition_session.findMany({
            where: { competition_id: competitionId },
            select: {
                user_id: true,
            },
        })) as SessionMetricRow[];

        const results = (await client.results.findMany({
            where: {
                question: {
                    competition_id: competitionId,
                    deleted_at: null,
                    competitions: {
                        deleted_at: null,
                    },
                },
            },
            select: {
                id: true,
                user_id: true,
                question_id: true,
                result: true,
                accepted: true,
                language: true,
                created_at: true,
                evaluated_at: true,
            },
            orderBy: { created_at: 'asc' },
        })) as ResultMetricRow[];

        const mcqRows = questions.some(
            (question) => question.type === config.questionTypes.mcq,
        )
            ? ((await client.results.findMany({
                  where: {
                      question: {
                          competition_id: competitionId,
                          deleted_at: null,
                          type: config.questionTypes.mcq,
                      },
                  },
                  select: {
                      id: true,
                      user_id: true,
                      question_id: true,
                      question_choices: {
                          select: { id: true },
                      },
                  },
                  orderBy: { id: 'asc' },
              })) as McqResultMetricRow[])
            : [];

        const fillRows = questions.some(
            (question) => question.type === config.questionTypes.fill,
        )
            ? ((await client.results.findMany({
                  where: {
                      question: {
                          competition_id: competitionId,
                          deleted_at: null,
                          type: config.questionTypes.fill,
                      },
                  },
                  select: {
                      id: true,
                      user_id: true,
                      question_id: true,
                      submission: true,
                  },
                  orderBy: { id: 'asc' },
              })) as FillResultMetricRow[])
            : [];

        const startedUserIds = new Set(
            sessions.map((session) => session.user_id),
        );
        const participantIds = new Set(results.map((result) => result.user_id));
        const totalPossiblePoints = questions.reduce(
            (total, question) => total + question.points,
            0,
        );

        const resultsByUser = new Map<number, ResultMetricRow[]>();
        const resultsByQuestion = new Map<number, ResultMetricRow[]>();
        results.forEach((result) => {
            const userResults = resultsByUser.get(result.user_id) || [];
            userResults.push(result);
            resultsByUser.set(result.user_id, userResults);

            const questionResults =
                resultsByQuestion.get(result.question_id) || [];
            questionResults.push(result);
            resultsByQuestion.set(result.question_id, questionResults);
        });

        const mcqRowsByQuestion = new Map<number, McqResultMetricRow[]>();
        mcqRows.forEach((result) => {
            const questionRows =
                mcqRowsByQuestion.get(result.question_id) || [];
            questionRows.push(result);
            mcqRowsByQuestion.set(result.question_id, questionRows);
        });

        const fillRowsByQuestion = new Map<number, FillResultMetricRow[]>();
        fillRows.forEach((result) => {
            const questionRows =
                fillRowsByQuestion.get(result.question_id) || [];
            questionRows.push(result);
            fillRowsByQuestion.set(result.question_id, questionRows);
        });

        const longQuestionIds = new Set(
            questions
                .filter(
                    (question) => question.type === config.questionTypes.long,
                )
                .map((question) => question.id),
        );
        const isPendingManualEvaluation = (result: ResultMetricRow) =>
            longQuestionIds.has(result.question_id) && !result.evaluated_at;

        const finalScores: number[] = [];
        const questionsAttemptedCounts: number[] = [];
        let attemptedAllQuestionsCount = 0;

        resultsByUser.forEach((userResults) => {
            const finalScore = userResults.reduce(
                (total, result) => total + result.result,
                0,
            );
            const attemptedQuestions = new Set(
                userResults.map((result) => result.question_id),
            );

            finalScores.push(finalScore);
            questionsAttemptedCounts.push(attemptedQuestions.size);

            if (
                questions.length > 0 &&
                attemptedQuestions.size === questions.length
            ) {
                attemptedAllQuestionsCount++;
            }
        });

        const participantCount = participantIds.size;
        const submissionCount = results.length;
        const firstSubmission = results[0]?.created_at || null;
        const lastSubmission = results[results.length - 1]?.created_at || null;
        const pendingEvaluations = results.filter(
            isPendingManualEvaluation,
        ).length;

        const questionInsights = questions.map((question) => {
            const questionResults = resultsByQuestion.get(question.id) || [];
            const questionParticipantIds = new Set(
                questionResults.map((result) => result.user_id),
            );
            const questionParticipantCount = questionParticipantIds.size;
            const acceptedRows = questionResults.filter(
                (result) => result.accepted,
            );

            const firstResultByUser = new Map<number, ResultMetricRow>();
            questionResults.forEach((result) => {
                if (!firstResultByUser.has(result.user_id)) {
                    firstResultByUser.set(result.user_id, result);
                }
            });

            const isSuccessfulResult = (result: ResultMetricRow) => {
                if (question.type === config.questionTypes.long) {
                    return Boolean(result.evaluated_at && result.result > 0);
                }

                return result.accepted;
            };

            const successfulParticipantIds = new Set(
                questionResults
                    .filter(isSuccessfulResult)
                    .map((result) => result.user_id),
            );

            const firstTrySuccessfulCount = Array.from(
                firstResultByUser.values(),
            ).filter(isSuccessfulResult).length;

            const insight: InsightsQuestion = {
                id: question.id,
                title: question.title || 'Untitled question',
                type: question.type,
                position: question.position,
                points: question.points,
                neg_points: question.neg_points,
                participant_count: questionParticipantCount,
                submission_count: questionResults.length,
                attempt_rate: ratio(questionParticipantCount, participantCount),
                accepted_submission_count: acceptedRows.length,
                rejected_submission_count:
                    questionResults.length - acceptedRows.length,
                successful_participant_count: successfulParticipantIds.size,
                participant_success_rate: ratio(
                    successfulParticipantIds.size,
                    questionParticipantCount,
                ),
                first_try_success_rate: ratio(
                    firstTrySuccessfulCount,
                    questionParticipantCount,
                ),
                average_attempts_per_participant: ratio(
                    questionResults.length,
                    questionParticipantCount,
                ),
                average_score_per_participant: ratio(
                    questionResults.reduce(
                        (total, result) => total + result.result,
                        0,
                    ),
                    questionParticipantCount,
                ),
                positive_result_count: questionResults.filter(
                    (result) => result.result > 0,
                ).length,
                negative_result_count: questionResults.filter(
                    (result) => result.result < 0,
                ).length,
                zero_result_count: questionResults.filter(
                    (result) => result.result === 0,
                ).length,
                pending_evaluations: questionResults.filter(
                    isPendingManualEvaluation,
                ).length,
            };

            if (question.type === config.questionTypes.mcq) {
                const questionMcqRows =
                    mcqRowsByQuestion.get(question.id) || [];

                insight.mcq = {
                    choices: (question.question_choices || []).map((choice) => {
                        const selectingUserIds = new Set<number>();
                        let selectionCount = 0;

                        questionMcqRows.forEach((result) => {
                            if (
                                result.question_choices.some(
                                    (selectedChoice) =>
                                        selectedChoice.id === choice.id,
                                )
                            ) {
                                selectionCount++;
                                selectingUserIds.add(result.user_id);
                            }
                        });

                        return {
                            id: choice.id,
                            text: choice.text || 'Untitled choice',
                            is_correct: choice.is_correct,
                            selection_count: selectionCount,
                            distinct_user_count: selectingUserIds.size,
                            distinct_user_percentage: ratio(
                                selectingUserIds.size,
                                questionParticipantCount,
                            ),
                        };
                    }),
                };
            }

            if (question.type === config.questionTypes.fill) {
                const correctAnswers = new Set(
                    (question.question_choices || []).map((choice) =>
                        normalizeFillAnswer(
                            choice.text || '',
                            question.case_sensitive,
                        ),
                    ),
                );
                const answerGroups = new Map<
                    string,
                    {
                        count: number;
                        users: Set<number>;
                    }
                >();

                const questionFillRows =
                    fillRowsByQuestion.get(question.id) || [];

                questionFillRows.forEach((result) => {
                    const answer = normalizeFillAnswer(
                        result.submission || '',
                        question.case_sensitive,
                    );

                    if (!answer) return;

                    const group = answerGroups.get(answer) || {
                        count: 0,
                        users: new Set<number>(),
                    };
                    group.count++;
                    group.users.add(result.user_id);
                    answerGroups.set(answer, group);
                });

                const sortedAnswers = Array.from(answerGroups.entries())
                    .map(([answer, group]) => ({
                        answer,
                        count: group.count,
                        distinct_user_count: group.users.size,
                        is_correct: correctAnswers.has(answer),
                    }))
                    .sort(
                        (a, b) =>
                            b.distinct_user_count - a.distinct_user_count ||
                            b.count - a.count ||
                            a.answer.localeCompare(b.answer),
                    );

                const topAnswers = sortedAnswers.slice(0, 8);
                const topSubmissionCount = topAnswers.reduce(
                    (total, answer) => total + answer.count,
                    0,
                );
                const groupedSubmissionCount = sortedAnswers.reduce(
                    (total, answer) => total + answer.count,
                    0,
                );

                insight.fill = {
                    top_answers: topAnswers,
                    other_submission_count:
                        groupedSubmissionCount - topSubmissionCount,
                };
            }

            if (question.type === config.questionTypes.code) {
                const languageGroups = new Map<
                    string,
                    {
                        count: number;
                        users: Set<number>;
                    }
                >();

                questionResults.forEach((result) => {
                    const language = result.language || 'unknown';
                    const group = languageGroups.get(language) || {
                        count: 0,
                        users: new Set<number>(),
                    };
                    group.count++;
                    group.users.add(result.user_id);
                    languageGroups.set(language, group);
                });

                insight.code = {
                    languages: Array.from(languageGroups.entries())
                        .map(([language, group]) => ({
                            language,
                            count: group.count,
                            distinct_user_count: group.users.size,
                        }))
                        .sort(
                            (a, b) =>
                                b.count - a.count ||
                                a.language.localeCompare(b.language),
                        ),
                };
            }

            if (question.type === config.questionTypes.long) {
                const evaluatedRows = questionResults.filter(
                    (result) => result.evaluated_at,
                );

                insight.long = {
                    evaluated_count: evaluatedRows.length,
                    pending_count:
                        questionResults.length - evaluatedRows.length,
                    average_evaluated_score: ratio(
                        evaluatedRows.reduce(
                            (total, result) => total + result.result,
                            0,
                        ),
                        evaluatedRows.length,
                    ),
                };
            }

            return insight;
        });

        return {
            generated_at: new Date().toISOString(),
            overview: {
                started_count: startedUserIds.size,
                participant_count: participantCount,
                submission_count: submissionCount,
                attempted_all_questions_count: attemptedAllQuestionsCount,
                completion_rate: ratio(
                    attemptedAllQuestionsCount,
                    participantCount,
                ),
                average_questions_attempted: ratio(
                    questionsAttemptedCounts.reduce(
                        (total, count) => total + count,
                        0,
                    ),
                    participantCount,
                ),
                average_final_score: ratio(
                    finalScores.reduce((total, score) => total + score, 0),
                    participantCount,
                ),
                median_final_score: median(finalScores),
                pending_evaluations: pendingEvaluations,
                first_submission_at: firstSubmission
                    ? firstSubmission.toISOString()
                    : null,
                last_submission_at: lastSubmission
                    ? lastSubmission.toISOString()
                    : null,
                score_distribution: buildScoreDistribution(
                    finalScores,
                    totalPossiblePoints,
                ),
            },
            questions: questionInsights,
        };
    }
}
