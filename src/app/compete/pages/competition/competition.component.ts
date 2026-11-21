import {
    Component,
    ElementRef,
    HostListener,
    OnDestroy,
    OnInit,
    ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ScoresDataService } from 'src/app/services/data/scores-data.service';
import {
    CompetitionInfo,
    QuestionProgress,
    domainName,
    ExecutionInfo,
    HunterLanguage,
    protocol,
    QuestionInfo,
    resCode,
    result,
    ScoresMeta,
    UserInfo,
    environment,
    QuestionChoice,
    supportEmail,
} from 'src/environments/environment';
import { AuthService } from '../../../services/auth/auth.service';
import { CompetitionsDataService } from 'src/app/services/competitions-data/competitions-data.service';
import {
    faAddressCard,
    faBackward,
    faBug,
    faCheckCircle,
    faChevronDown,
    faChevronUp,
    faCircleHalfStroke,
    faClipboardList,
    faCloud,
    faCodeMerge,
    faCompress,
    faEdit,
    faEnvelopeCircleCheck,
    faEnvelopeOpenText,
    faExpand,
    faHourglassHalf,
    faLock,
    faPlay,
    faRotateRight,
    faSitemap,
    faSpinner,
    faStopwatch,
    faTableColumns,
    faTicket,
    faUserMinus,
    faShareAlt,
    faRepeat,
    faEye,
    faEyeSlash,
} from '@fortawesome/free-solid-svg-icons';
import { prettyDuration } from 'src/app/utils/utils';
import { Title } from '@angular/platform-browser';
import { MatSnackBar } from '@angular/material/snack-bar';
import { faCircle, faClock } from '@fortawesome/free-regular-svg-icons';
import confetti from 'canvas-confetti';

@Component({
    selector: 'competition',
    templateUrl: './competition.component.html',
    styleUrls: ['./competition.component.scss'],
})
export class CompetitionComponent implements OnInit, OnDestroy {
    layoutIcon = faTableColumns;
    judgeLoadingIcon = faSpinner;
    loginIcon = faAddressCard;
    timerIcon = faHourglassHalf;
    upIcon = faChevronUp;
    downIcon = faChevronDown;
    submitIcon = faEnvelopeOpenText;
    playIcon = faPlay;
    reportIcon = faBug;
    tickIcon = faCheckCircle;
    circleIcon = faCircle;
    halfIcon = faCircleHalfStroke;
    clockIcon = faClock;
    practiceIcon = faRepeat;
    ticketIcon = faTicket;
    stopwatchIcon = faStopwatch;
    editIcon = faEdit;
    lockIcon = faLock;
    backIcon = faBackward;
    cloudIcon = faCloud;
    refreshIcon = faRotateRight;
    negativeIcon = faUserMinus;
    orgIcon = faSitemap;
    emailIcon = faEnvelopeCircleCheck;
    branchIcon = faCodeMerge;
    progressIcon = faClipboardList;
    shareIcon = faShareAlt;
    expandIcon = faExpand;
    compressIcon = faCompress;
    eyeIcon = faEye;
    eyeSlashIcon = faEyeSlash;

    isFocusMode = false;
    splitPercent = 45;
    isResizing = false;

    @ViewChild('hrLayoutContainer')
    hrLayoutContainer?: ElementRef<HTMLDivElement>;

    private handleFullscreenChange = () => {
        this.isFocusMode = !!document.fullscreenElement;
    };

    showInstructionP = false;
    detailsExpanded = false;
    showSignInP = false;
    resetAttemptsP = false;
    progressReportP = false;
    scoresMeta: ScoresMeta = null;
    isHostUser = false;

    evaluationChangeOccurred = false;

    loading = 0;
    fetchSubmissionMsg = '';

    c_id: number = 0;
    q_idx: number = 0;

    hrlayout: boolean = true;
    bottomSection = false;

    viewSubmissionResult: result | undefined;
    questionsProgress: Array<QuestionProgress> = [];

    isAuthenticated: boolean = false;
    user = {} as UserInfo;
    competition = {} as CompetitionInfo;

    evaluation: Array<result> = [];

    questionSelected = -1;
    questionSelectedInfo: QuestionInfo | null = null;
    judgeInProgress = false;
    solutionOutput: ExecutionInfo = {
        expected: '',
        output: '',
        success: false,
        meta: '',
    };
    languageSelected: HunterLanguage = 'cpp';
    codeWritten: string = '';

    timeRemaining = '(-_-)';
    hasEnded = false;
    timeLimitReached = false;
    notStarted = false;
    startable = false;
    communityMemberRequired = false;

    subscriptions: Subscription[] = [];
    timeInterval: any = null;

    constructor(
        private route: ActivatedRoute,
        private authService: AuthService,
        private router: Router,
        private competitionsService: CompetitionsDataService,
        private scoresDataService: ScoresDataService,
        private titleService: Title,
        private snackBar: MatSnackBar,
    ) {
        const idParam = parseInt(
            this.route.snapshot.paramMap.get('competition_id') || '',
        );

        const fragIdx = parseInt(this.route.snapshot.fragment || '');
        const idQues = parseInt(
            this.route.snapshot.paramMap.get('ques_id') || '',
        );

        if (idParam) {
            this.c_id = idParam;
        }

        if (!Number.isNaN(fragIdx)) {
            this.q_idx = fragIdx;
        } else if (idQues) {
            this.q_idx = idQues;
        }

        titleService.setTitle('Participate - Hunter');

        this.user = this.authService.user;
        this.isAuthenticated = this.authService.isAuthenticated.value;
    }

    ngOnInit(): void {
        document.addEventListener(
            'fullscreenchange',
            this.handleFullscreenChange,
        );

        document
            .getElementsByTagName('bottom-app-bar')[0]
            .classList.add('hidden');

        document.addEventListener('keydown', (event) => {
            if (event.shiftKey && event.altKey && event.key == 'J') {
                this.postSolution(true);
            }

            if (event.ctrlKey && event.key == '`') {
                this.bottomSection = !this.bottomSection;
            }

            this.lastEditorContent(true);
        });

        if (
            /iPhone|iPad|iPod|Android|Opera Mini|IEMobile|BlackBerry|WPDesktop/i.test(
                navigator.userAgent,
            )
        ) {
            // alert(
            //     'Participating in competitions is not recommended on your device. Hunter is designed to be best viewed on desktops.'
            // );
            this.hrlayout = false;
        }

        this.fetchData();

        if (this.isAuthenticated) {
            return;
        }

        this.loading++;
        this.subscriptions.push(
            this.authService.authenticate_credentials().subscribe({
                next: (res) => {
                    this.loading--;

                    if (res.status == 202) {
                        const body = res.body as UserInfo;
                        this.user = body;
                        this.isAuthenticated = true;
                        this.authService.user = this.user;
                        this.authService.isAuthenticated.next(true);
                    }
                },
                error: (err) => {
                    this.loading--;
                },
            }),
        );
    }

    ngOnDestroy() {
        document.removeEventListener(
            'fullscreenchange',
            this.handleFullscreenChange,
        );

        document
            .getElementsByTagName('bottom-app-bar')[0]
            .classList.remove('hidden');

        this.unsubscribeAll();
        clearInterval(this.timeInterval);
    }

    unsubscribeAll() {
        let sub = this.subscriptions.pop();
        while (sub) {
            sub.unsubscribe();
            sub = this.subscriptions.pop();
        }
    }

    getTimeLimit() {
        return {
            hours: Math.floor(this.competition.time_limit! / 60),
            mins: this.competition.time_limit! % 60,
        };
    }

    openLastResponse() {
        this.bottomSection = !this.bottomSection;
    }

    clearOutput() {
        this.solutionOutput = {
            expected: '',
            meta: '',
            output: '',
            success: false,
        };
    }

    getAcceptedSubmissions() {
        return this.evaluation.filter((ev) => ev.accepted).length;
    }

    getRejectedSubmissions() {
        return this.evaluation.filter((ev) => !ev.accepted).length;
    }

    getAcceptedSolutions() {
        return this.questionsProgress.filter((qp) => qp.accepted).length;
    }

    getTotalScore(question_id?: number) {
        var total = 0;

        this.questionsProgress.forEach((qp) => {
            if (question_id && qp.question_id !== question_id) {
                return;
            }

            total += qp.total;
        });
        return total;
    }

    redirectToGitHubOAuth() {
        window.open(`${environment.apiUrl}/oauth/github`);
    }

    scrollToTop() {
        setTimeout(() => {
            document.querySelector('.bottom-section')?.scrollTo({
                behavior: 'smooth',
                top: 0,
            });
        });
    }

    selectNextPrev(i: number) {
        const count = this.competition.questions?.length ?? 0;
        const next = Math.min(
            Math.max(this.questionSelected + i, 0),
            count - 1,
        );
        this.selectQuestion(next);
    }

    uiIsContestStartable() {
        return this.notStarted && this.startable;
    }

    startCompetitionSession(disclaimer = true) {
        if (!this.uiIsContestStartable()) {
            if (this.communityMemberRequired) {
                this.snackBar.open(
                    'Please join the community first before continuing, Redirecting to community page...',
                );

                setTimeout(() => {
                    this.router.navigate([
                        `/communities/browse/${this.competition?.community?.id}`,
                    ]);

                    this.snackBar.open(
                        'Proceed to join the community by clicking "Join Community" button',
                    );
                }, 1000);
            } else {
                this.snackBar.open(
                    'Competition has not started yet, please come back later.',
                );
            }
            return;
        }

        if (disclaimer) {
            this.showInstructionP = true;
            return;
        }

        this.loading++;

        this.competitionsService
            .startCompetitionSession({ id: this.c_id })
            ?.subscribe({
                next: () => {
                    window.location.reload();
                },
                error: (error) => {
                    this.loading--;
                    this.snackBar.open(error.error);
                },
            });
    }

    getQuestionById(id: number) {
        return this.competition.questions?.find((q) => q.id === id);
    }

    submitAnswerBasedQues() {
        if (!this.questionSelectedInfo) {
            return;
        }

        this.judgeInProgress = true;

        this.loading++;
        this.enableSubmitControls(false);

        this.subscriptions.push(
            this.competitionsService
                .judgeSolution({
                    for: {
                        competition_id: this.c_id,
                        question_id: this.questionSelectedInfo.id,
                        type: this.questionSelectedInfo.type,
                    },
                    // MCQ selection is tracked on `selected`; the wire
                    // format marks chosen choices via `is_correct`.
                    solution:
                        this.questionSelectedInfo.type === 1
                            ? {
                                  ...this.questionSelectedInfo,
                                  question_choices:
                                      this.questionSelectedInfo.question_choices?.map(
                                          (choice) => ({
                                              ...choice,
                                              is_correct:
                                                  choice.selected === true,
                                          }),
                                      ),
                              }
                            : this.questionSelectedInfo,
                })
                .subscribe({
                    next: (res) => {
                        this.loading--;
                        this.judgeInProgress = false;
                        this.enableSubmitControls(true);
                        this.scrollToTop();

                        // Submit and next for non-coding questions
                        if (!this.isCodingQues(this.questionSelectedInfo!)) {
                            setTimeout(() => this.selectNextPrev(1));
                        }

                        if ((res.body as ExecutionInfo)?.success) {
                            this.showConfetti();
                        }

                        this.evaluationChangeOccurred =
                            !this.evaluationChangeOccurred;

                        const attemptedBefore = this.questionsProgress.length;
                        this.subscriptions.push(
                            this.fetchProgress(() =>
                                this.maybeShowProgressReport(attemptedBefore),
                            ),
                        );
                    },

                    error: (err) => {
                        this.loading--;
                        this.judgeInProgress = false;
                        this.snackBar.open(err.error);

                        this.enableSubmitControls(true);
                        this.scrollToTop();
                        this.solutionOutput = err.statusText;
                    },
                }),
        );
    }

    async showConfetti() {
        confetti({
            particleCount: 10,
            spread: 20,
            origin: { y: 1, x: 0.95 },
            angle: 105,
        });
    }

    executeCode(samples = false) {
        if (!this.codeWritten) {
            this.solutionOutput.output = 'Empty solution';
            return;
        }

        const selectedQuestion =
            this.competition.questions?.[this.questionSelected];
        if (!selectedQuestion) {
            this.snackBar.open('Please select a question first');
            return;
        }

        this.solutionOutput.output = '';
        this.judgeInProgress = true;

        this.loading++;
        this.enableSubmitControls(false);
        this.subscriptions.push(
            this.competitionsService
                .judgeSolution(
                    {
                        for: {
                            competition_id: this.c_id,
                            question_id: selectedQuestion.id,
                            type: 0,
                        },
                        solution: {
                            lang: this.languageSelected,
                            code: this.codeWritten,
                        },
                    },
                    samples,
                )
                .subscribe({
                    next: (res) => {
                        this.loading--;
                        this.judgeInProgress = false;
                        this.enableSubmitControls(true);
                        this.scrollToTop();

                        if (res.status == resCode.success) {
                            this.solutionOutput = res.body as ExecutionInfo;

                            if (this.solutionOutput.success) {
                                this.showConfetti();
                            }
                        } else {
                            this.solutionOutput.output = res.statusText;
                        }

                        this.evaluationChangeOccurred =
                            !this.evaluationChangeOccurred;

                        const attemptedBefore = this.questionsProgress.length;
                        this.subscriptions.push(
                            this.fetchProgress(() =>
                                this.maybeShowProgressReport(attemptedBefore),
                            ),
                        );
                    },

                    error: (err) => {
                        this.loading--;
                        this.judgeInProgress = false;

                        this.enableSubmitControls(true);
                        this.scrollToTop();
                        this.solutionOutput = err.statusText;
                    },
                }),
        );
    }

    postSolution(samples = false) {
        if (!this.isAuthenticated) {
            this.showSignInP = true;
            return;
        }

        if (!this.questionSelectedInfo) {
            return;
        }

        this.clearOutput();

        if (this.questionSelected == -1) {
            this.solutionOutput.output = 'No question selected';
            return;
        }

        if (this.questionSelectedInfo.type === 0) {
            this.bottomSection = true;
            this.scrollToTop();
            this.executeCode(samples);
        } else {
            this.submitAnswerBasedQues();
        }
    }

    fetchLastSubmission() {
        if (!this.questionSelectedInfo) {
            return;
        }

        this.fetchSubmissionMsg = '';
        this.loading++;
        this.subscriptions.push(
            this.competitionsService
                .getLastSubmission({
                    competition_id: this.competition.id,
                    question_id: this.questionSelectedInfo.id,
                    lang: this.languageSelected,
                })
                .subscribe({
                    next: (res) => {
                        this.codeWritten = res.body?.data ?? '';
                        this.loading--;
                    },
                    error: (err) => {
                        this.loading--;
                        this.fetchSubmissionMsg =
                            '* Not found any .' +
                            this.languageSelected +
                            ' submission';
                    },
                }),
        );
    }

    resetMyAttempts() {
        this.resetAttemptsP = false;
        this.subscriptions.push(
            this.competitionsService
                .deleteMyAttempts(this.competition.id)
                .subscribe({
                    next: () => {
                        this.snackBar.open('Your attempts were deleted');
                        this.competition.questions?.forEach((q) => {
                            localStorage.removeItem(
                                `code-c${this.competition.id}-q${q.id}`,
                            );
                        });
                        this.fetchData();
                    },
                    error: () => {
                        this.snackBar.open('Could not delete your attempts');
                    },
                }),
        );
    }

    fetchData() {
        this.loading++;

        const dataSubscriptions = [
            this.competitionsService
                .getQuestions({ competition_id: this.c_id })
                .subscribe({
                    next: (res) => {
                        this.loading--;

                        this.competition = res.body as CompetitionInfo;
                        this.fetchProgress();
                        this.competitionsService.parseCompetitionTypes(
                            this.competition,
                        );

                        this.titleService.setTitle(
                            `${this.competition.title || 'Competition'}`,
                        );

                        if (!this.competition.scheduled_end_at) {
                            clearInterval(this.timeInterval);
                        }

                        // The host always sees the full participation page,
                        // regardless of session/schedule/community gates.
                        const isHost =
                            this.competition.host_user_id === this.user?.id;
                        this.isHostUser = isHost;

                        if (
                            !isHost &&
                            this.competition.community_only &&
                            !this.competition.community?.members?.length
                        ) {
                            this.communityMemberRequired = true;
                            this.notStarted = true;
                            this.startable = false;
                        }
                        // If submissions are not open yet, put it in not started state
                        else if (
                            !isHost &&
                            this.competition.scheduled_at &&
                            this.competition.scheduled_at.getTime() > Date.now()
                        ) {
                            this.notStarted = true;
                            this.startable = false;
                        }

                        // If user did not start the session for a non-practice contest, put it in not started state
                        else if (
                            !isHost &&
                            !this.competition.competition_sessions?.[0]
                                ?.created_at &&
                            !this.competition.practice
                        ) {
                            this.notStarted = true;
                            this.startable = true;
                        }

                        var submissionsClosingAt =
                            this.competition.scheduled_end_at;

                        if (
                            !this.competition.practice &&
                            this.competition.time_limit &&
                            this.competition.competition_sessions?.[0]
                                ?.created_at
                        ) {
                            const userStartingTime = new Date(
                                this.competition.competition_sessions?.[0]
                                    ?.created_at,
                            );

                            const timeLimitEndsAt = new Date(
                                userStartingTime.getTime() +
                                    this.competition.time_limit * 60 * 1000,
                            );

                            if (
                                !submissionsClosingAt ||
                                timeLimitEndsAt < submissionsClosingAt
                            ) {
                                submissionsClosingAt = timeLimitEndsAt;
                            }
                        }

                        if (
                            submissionsClosingAt &&
                            new Date() > submissionsClosingAt
                        ) {
                            this.hasEnded = true;

                            if (
                                !this.competition.scheduled_end_at ||
                                this.competition.scheduled_end_at >
                                    submissionsClosingAt
                            ) {
                                this.timeLimitReached = true;
                            }
                        }

                        if (submissionsClosingAt !== null) {
                            clearInterval(this.timeInterval);
                            this.timeInterval = setInterval(() => {
                                let seconds =
                                    (submissionsClosingAt!.getTime() -
                                        Date.now()) /
                                    1000;
                                if (seconds < 0) {
                                    this.timeRemaining = 'Closed';
                                    clearInterval(this.timeInterval);
                                    return;
                                }
                                this.timeRemaining =
                                    prettyDuration(seconds) + ' left';
                            }, 1000);
                        } else {
                            this.timeRemaining = 'Unlimited time';
                        }

                        if (this.competition.questions) {
                            this.selectQuestion(this.q_idx);
                        }
                    },
                    error: (err) => {
                        this.loading--;

                        if (err.status == resCode.notFound) {
                            this.router.navigate(['/404']);
                        }
                    },
                }),
        ];

        this.subscriptions.push(...dataSubscriptions);
    }

    fetchProgress(onDone?: () => void) {
        this.loading++;

        return this.scoresDataService
            .getProgress({ comp_id: this.c_id })
            .subscribe({
                next: (res) => {
                    this.loading--;

                    this.questionsProgress = res.body || [];
                    onDone?.();
                },
                error: () => {
                    this.loading--;
                },
            });
    }

    maybeShowProgressReport(attemptedBefore: number) {
        const total = this.competition.questions?.length || 0;

        if (
            total > 0 &&
            attemptedBefore < total &&
            this.questionsProgress.length >= total
        ) {
            this.progressReportP = true;
        }
    }

    openProgressReport() {
        this.subscriptions.push(
            this.fetchProgress(() => {
                this.progressReportP = true;
            }),
        );
    }

    selectReportQuestion(index: number) {
        this.progressReportP = false;
        this.selectQuestion(index);
    }

    getQuestionProgress(question_id: number) {
        return this.questionsProgress.find(
            (qp) => qp.question_id === question_id,
        );
    }

    getMaxScore() {
        return (
            this.competition.questions?.reduce(
                (total, q) => total + (q.points || 0),
                0,
            ) || 0
        );
    }

    getReportWidth(value: number, max?: number) {
        if (!max) {
            return 0;
        }
        return Math.max(0, Math.min(100, (value / max) * 100));
    }

    getAheadOf() {
        const total = this.scoresMeta?.total;
        const rank = this.scoresMeta?.user_details?.user_rank;
        if (!total || !rank) {
            return null;
        }
        return Math.max(
            0,
            Math.min(100, Math.round(((total - rank) / total) * 100)),
        );
    }

    getReportStatusIcon(question_id: number) {
        const qp = this.getQuestionProgress(question_id);
        if (!qp) {
            return this.circleIcon;
        }
        return qp.accepted ? this.tickIcon : this.halfIcon;
    }

    getReportScoreText(question: QuestionInfo) {
        const qp = this.getQuestionProgress(question.id);
        return `${qp ? qp.total : '—'}/${question.points}`;
    }

    compactTypeLabels = window.innerWidth <= 720;
    showAnswers = false;
    showSolutionP = false;

    @HostListener('window:resize')
    onWindowResize() {
        this.compactTypeLabels = window.innerWidth <= 720;
    }

    // On practice contests with "show answers" on, fill questions get
    // their first accepted answer pre-filled in the input.
    maybeRevealAnswer() {
        const ques = this.questionSelectedInfo;
        if (!this.showAnswers || !this.competition.practice || !ques) {
            return;
        }
        if (ques.type === 2 && ques.question_choices?.length) {
            ques.user_answer = ques.question_choices[0].text ?? '';
        }
    }

    // The green reveal highlight only applies when the current input
    // content matches an accepted answer for the question.
    isRevealedCorrect() {
        const ques = this.questionSelectedInfo;
        if (
            !this.showAnswers ||
            !this.competition.practice ||
            ques?.type !== 2
        ) {
            return false;
        }
        const answer = (ques.user_answer || '').trim();
        return (
            ques.question_choices?.some((choice) =>
                ques.case_sensitive
                    ? choice.text === answer
                    : choice.text?.trim().toLowerCase() ===
                      answer.toLowerCase(),
            ) ?? false
        );
    }

    toggleShowAnswers() {
        this.showAnswers = !this.showAnswers;
        this.onShowAnswersChange();
    }

    onShowAnswersChange() {
        if (this.showAnswers) {
            this.maybeRevealAnswer();
            return;
        }

        // Turning the reveal off clears what it filled/selected; code and
        // long-answer content is the participant's own and stays.
        this.competition.questions?.forEach((ques) => {
            if (ques.type === 1) {
                ques.question_choices?.forEach(
                    (choice) => (choice.selected = false),
                );
            } else if (ques.type === 2) {
                ques.user_answer = '';
            }
        });
    }

    selectQuestion(index: number, updateUrl = true) {
        if (!this.competition.questions?.length) {
            return;
        }

        this.questionSelected = index;
        this.questionSelectedInfo = this.competition.questions![index];

        if (!this.questionSelectedInfo) {
            this.selectQuestion(0);
            return;
        }

        this.lastEditorContent();
        this.maybeRevealAnswer();

        if (updateUrl) {
            this.router.navigate(['/compete/p', this.c_id], {
                fragment: index > 0 ? `${index}` : undefined,
                replaceUrl: true,
            });
        }

        if (this.questionSelected > 0) {
            this.titleService.setTitle(
                `Q${this.questionSelected + 1} - ${
                    this.competition.title || 'Competition'
                }`,
            );
        } else {
            this.titleService.setTitle(this.competition.title || 'Competition');
        }
    }

    getLastSubmission(ques: QuestionInfo | null) {
        if (this.competition.practice && ques?.type !== 0) {
            return null;
        }

        return ques?.results?.[0];
    }

    getQuestionCounts() {
        var counts = [0, 0, 0, 0];

        this.competition.questions?.forEach((ques) => {
            counts[ques.type]++;
        });

        return counts;
    }

    showChoiceAsSelected(choice: QuestionChoice) {
        if (choice.selected) {
            return true;
        }

        if (this.competition.practice) {
            return false;
        }

        const lastSub = this.getLastSubmission(this.questionSelectedInfo);

        if (!lastSub) {
            return false;
        }

        let wasIt = false;

        lastSub.question_choices?.forEach((qChoice) => {
            if (qChoice?.id === choice.id) {
                wasIt = true;
            }
        });

        return wasIt;
    }

    lastEditorContent(save?: boolean) {
        const storageKey = `code-c${this.questionSelectedInfo?.competition_id}-q${this.questionSelectedInfo?.id}`;

        if (save) {
            localStorage.setItem(storageKey, this.codeWritten);
        } else {
            const lastContent = localStorage.getItem(storageKey);

            if (lastContent) {
                this.codeWritten = lastContent;
            }
        }
    }

    toggleLayout() {
        this.hrlayout = !this.hrlayout;
    }

    enableSubmitControls(enable: boolean) {
        let elem = document.getElementById('submit_controls') as HTMLDivElement;

        if (enable) {
            elem.style.pointerEvents = 'initial';
            elem.style.opacity = '1';
        } else {
            elem.style.pointerEvents = 'none';
            elem.style.opacity = '0.5';
        }
    }

    async shareCompetition(event?: Event) {
        try {
            if (event) {
                event.preventDefault();
            }

            const url = this.getParticipationLink();
            const title = this.competition.title || 'Untitled contest';

            const parts: string[] = [];
            parts.push(title);

            if (
                this.competition.description &&
                this.competition.description.trim()
            ) {
                parts.push(this.competition.description.trim());
            }

            if (this.competition.scheduled_at) {
                const d = new Date(this.competition.scheduled_at);
                parts.push(`Scheduled: ${d.toLocaleString()}`);
            }

            const host = this.competition.host_user?.name;
            if (host) {
                parts.push(`Hosted by: ${host}`);
            }

            const community = this.competition.community?.name;
            if (community) {
                parts.push(`Community: ${community}`);
            }

            const text = parts.join('\n\n') + '\n\n' + url;

            // Try native share first
            if ((navigator as any)?.share) {
                try {
                    await (navigator as any).share({ title, text, url });
                    this.snackBar.open('Shared successfully');
                    return;
                } catch (err) {
                    // fallthrough to clipboard + mail
                }
            }

            // Copy URL to clipboard and show a snackbar with optional mail action
            let copied = false;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(url);
                } else {
                    const ta = document.createElement('textarea');
                    ta.value = url;
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    ta.remove();
                }
                copied = true;
            } catch (err) {
                copied = false;
            }

            const subject = encodeURIComponent(title);
            const body = encodeURIComponent(text);
            const mailto = `mailto:?subject=${subject}&body=${body}`;

            if (copied) {
                const ref = this.snackBar.open(
                    'Link copied to clipboard',
                    'Compose email',
                    {
                        duration: 8000,
                    },
                );

                ref.onAction().subscribe(() => {
                    window.location.href = mailto;
                });
            } else {
                // If copy failed, open mailto as a fallback
                window.location.href = mailto;
            }
        } catch (err) {
            this.snackBar.open('Unable to share');
        }
    }

    getParticipationLink() {
        return `${protocol}://${domainName}/compete/p/${this.competition.id}`;
    }

    reportCompetitionLink() {
        var mailtoString = `mailto:${supportEmail}?subject=%5BReport%5D%20${
            this.competition.title || '<Untitled competition>'
        }&body=I%20would%20like%20to%20report%20the%20following%20competition.%0A%0ALink%3A%20${this.getParticipationLink()}%0A%0AREASON%3A%0A%3CPlease%20specify%20your%20reason%20here%3E%0A%0AACTION%20REQUEST%3A%0A%3CPlease%20specify%20what%20action%20do%20you%20wish%20the%20Hunter%20to%20take%3E`;

        return mailtoString;
    }

    alreadySelectedOptions() {
        let alreadySelected = 0;

        this.questionSelectedInfo?.question_choices?.forEach((ch) => {
            if (this.showChoiceAsSelected(ch)) {
                alreadySelected++;
            }
        });

        return alreadySelected;
    }

    handleChoiceSelection(choice: QuestionChoice) {
        let alreadySelected = this.alreadySelectedOptions();

        if (!choice.selected) {
            alreadySelected++;
        }

        if (alreadySelected > (this.questionSelectedInfo?.correct_count || 0)) {
            this.snackBar.open(
                `Cannot select more than ${
                    alreadySelected - 1
                } choice(s), please un-select some option to choose a new one.`,
            );
            return;
        }

        choice.selected = !choice.selected;
    }

    numOfWordsWritten(content: string) {
        if (!content?.trim()) {
            return 0;
        }
        return content?.trim().split(' ').length;
    }

    isLongAnswerAcceptable(content: string) {
        return (
            this.numOfWordsWritten(content) >=
            (this.questionSelectedInfo?.char_limit || 0)
        );
    }

    uiStartButtonText() {
        if (this.notStarted && this.communityMemberRequired) {
            return 'Only Community Members can participate';
        } else if (!this.notStarted || this.startable) {
            if (this.hasEnded) {
                return 'Submissions closed, View questions';
            } else {
                return "I'm ready, Start now*";
            }
        }
        return '';
    }

    isCodingQues(ques: QuestionInfo) {
        return ques.type === 0;
    }

    uiIsLastQuestion(ques: QuestionInfo) {
        if (!this.competition.questions?.length) {
            return true;
        }

        let quesIndex = this.competition.questions?.findIndex(
            (v) => v.id === ques.id,
        );

        return quesIndex === this.competition.questions?.length - 1;
    }

    toggleFocusMode(): void {
        this.isFocusMode = !this.isFocusMode;
        if (this.isFocusMode) {
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen().catch(() => {});
            }
        } else {
            if (document.fullscreenElement && document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
            }
        }
    }

    startResize(event: MouseEvent | TouchEvent): void {
        event.preventDefault();
        this.isResizing = true;

        const onMove = (e: MouseEvent | TouchEvent) => {
            if (!this.hrLayoutContainer?.nativeElement) return;
            const containerRect =
                this.hrLayoutContainer.nativeElement.getBoundingClientRect();
            const clientX =
                'touches' in e
                    ? e.touches[0].clientX
                    : (e as MouseEvent).clientX;
            const offset = clientX - containerRect.left;
            let percent = (offset / containerRect.width) * 100;
            if (percent < 30) percent = 30;
            if (percent > 70) percent = 70;
            this.splitPercent = percent;
        };

        const onEnd = () => {
            this.isResizing = false;
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onEnd);
            window.dispatchEvent(new Event('resize'));
        };

        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onEnd);
    }
}
