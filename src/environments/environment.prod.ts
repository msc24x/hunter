// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const protocol = 'https';
export const domainName = 'hunter.cambo.in';
export const supportEmail = 'contact@cambo.in';

export const environment = {
    production: true,
    apiUrl: `${protocol}://${domainName}/api`,
    version: 'v2.0-beta',
    sentry_dsn:
        'https://3e92c710b11d4bebbec3b0a328ba707b@glitchtip.ampere.cambo.in/1',
};

export interface UserInfo {
    id: number;
    email: string;
    name: string;
    avatar_url?: string;
    blog_url?: string;
    github_url?: string;
    linkedin_url?: string;

    email_updates_disabled_at?: Date | null;

    hunt_points?: number;
    participated?: Array<CompetitionInfo>;

    competitions?: Array<CompetitionInfo>;
}

export type HunterLanguage = 'cpp' | 'py' | 'c' | 'js' | 'ts' | 'go' | 'java';

export type QuestionVerification = {
    id: number;
    created_at: Date;
    submission: string;
    language: string;
    reason: string;
    success: boolean;
    question_id: number;
};

export interface CompetitionInfoCounts {
    questions: number;
}

export interface CompetitionInfo {
    id: number;
    host_user_id: number;
    host_user?: UserInfo;
    title: string;
    hidden_scoreboard: boolean;
    randomize_questions: boolean;
    visibility: 'PRIVATE' | 'PUBLIC' | 'INVITE';
    description: string;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
    scheduled_at: Date | null;
    scheduled_end_at: Date | null;
    time_limit: number | null;
    rating: number;
    practice: boolean;
    host_preview_only?: boolean;
    questions?: QuestionInfo[];
    competition_sessions?: CompetitionSession[];
    competition_invites?: CompetitionInvite[];
    community_id?: number;
    community_only?: boolean;
    community?: Community;
    question_type_counts?: { [type: number]: number };

    _count: CompetitionInfoCounts;
}

export type CompetitionSession = {
    id: number;
    user_id: number;
    user_info?: UserInfo;
    competition_id: number;
    competitions?: CompetitionInfo;
    created_at: Date;
};

export type CompetitionInvite = {
    id: number;
    uuid: string;
    email: string;
    user_id: number;
    user?: UserInfo;
    competition_id: number;
    competition?: CompetitionInfo;
    created_at: Date;
    accepted_at: Date | null;
};

export type HunterExecutable = {
    for: {
        competition_id: number;
        question_id: number;
        type: number;
    };

    solution:
        | {
              lang: 'py' | 'c' | 'cpp' | 'js' | string;
              code: string;
          }
        | QuestionInfo;
};

export type ExecutionInfo = {
    success: boolean;
    output: string;
    expected: string;
    meta: string;
};

export type result = {
    id: number;
    user_id: number;
    evaluated_by_id?: number;
    evaluated_by?: UserInfo;
    user_name: string;
    user_avatar_url: string;
    user_rank: number;
    result: number;
    accepted: boolean;
    created_at?: string;
    created_at_diff?: number;
    evaluated_at?: string;
    language?: HunterLanguage;
    neg_result?: number;
    final_result?: number;
    questions_attempted?: number;
    submission?: string;
    meta?: string;
    question_choices?: QuestionChoice[];
    question?: QuestionInfo;
    user?: UserInfo;
};

export type ScoresMeta = {
    total: number;
    user_details: result | undefined;
} | null;

export type ContestInsightsScoreDistributionBucket = {
    label: string;
    count: number;
};

export type ContestInsightsQuestion = {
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

export type ContestInsights = {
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
        score_distribution: ContestInsightsScoreDistributionBucket[];
    };
    questions: ContestInsightsQuestion[];
};

export type LeaderboardData = {
    meta: { total: number };
    rows: Array<result>;
};

export type resultFull = {
    id: number;
    user: UserInfo;
    question_id: number;
    result: number;
    submission?: string;
    meta?: string;
};

export type QuestionProgress = {
    question_id: number;
    total: number;
    accepted: boolean;
};

export const apiEndpoints = {
    login: environment.apiUrl + '/login',
    authenticate: environment.apiUrl + '/authenticate',
    logout: environment.apiUrl + '/logout',
    competition: environment.apiUrl + '/competition',
    competitionQuality: environment.apiUrl + '/competition/{0}/quality',
    competitionSession: environment.apiUrl + '/competition/{0}/session',
    myAttempts: environment.apiUrl + '/competitions/{0}/my-attempts',
    competitionInvites: environment.apiUrl + '/competitions/{0}/invites',
    competitionInviteDelete:
        environment.apiUrl + '/competitions/{0}/invites/{1}',
    invites: environment.apiUrl + '/competitions/invites/{0}',
    getCompetitions: environment.apiUrl + '/competitions',
    question: environment.apiUrl + '/competitions/{0}/questions/{1}',
    deleteQuestion: environment.apiUrl + '/question/delete',
    postFile: environment.apiUrl + '/question/upload',
    submit: environment.apiUrl + '/submit',
    user: environment.apiUrl + '/users',
    results: environment.apiUrl + '/competitions/{0}/results/{1}',
    evaluationsAll: environment.apiUrl + '/competitions/{0}/evaluations',
    evaluations: environment.apiUrl + '/competitions/{0}/evaluations/{1}',
    resultsAll: environment.apiUrl + '/competitions/{0}/results',
    insights: environment.apiUrl + '/competitions/{0}/insights',
    progress: environment.apiUrl + '/competitions/{0}/progress',
    leaderboard: environment.apiUrl + '/leaderboard',
    submission: environment.apiUrl + '/submission/',
    communities: environment.apiUrl + '/communities/',
    communityMemberships: environment.apiUrl + '/communities/memberships',
    community: environment.apiUrl + '/communities/{0}',
    pendingCommunityMemberships:
        environment.apiUrl + '/communities/{0}/memberships/pending',
    approvedCommunityMemberships:
        environment.apiUrl + '/communities/{0}/memberships/approved',
    updateCommunityMemberships:
        environment.apiUrl + '/communities/{0}/memberships/{1}',
    updateMemberPermissions:
        environment.apiUrl + '/communities/{0}/permissions',
    joinCommunity: environment.apiUrl + '/communities/{0}/join',
    leaveCommunity: environment.apiUrl + '/communities/{0}/leave',
    createCommunity: environment.apiUrl + '/communities/create',
    updateCommunity: environment.apiUrl + '/communities/{0}',
    questionImport: environment.apiUrl + '/competitions/{0}/questions/import',
    questionImportSchema:
        environment.apiUrl + '/competitions/questions/import/schema',
    materials: environment.apiUrl + '/competitions/{0}/materials',
    materialDetail: environment.apiUrl + '/competitions/{0}/materials/{1}',
    tokens: environment.apiUrl + '/tokens',
    token: environment.apiUrl + '/tokens/{0}',
    mcp: environment.apiUrl + '/mcp',
};

export const templates = {
    cpp: '#include <iostream>\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main(){\n\t//write code\n\treturn 0;\n}',
    c: '#include"stdio.h"\n#include"string.h"\n#include"math.h"\n#include"stdlib.h"\n#include"ctype.h"\n#include"limits.h"\n#include"time.h"\n#include"stdbool.h"\n\nint main(){\n\t//write code\n\treturn 0;\n}',
    py: '# write code',
    js: "const readline = require('readline');\n\nconst stdio = readline.createInterface({\n    input: process.stdin,\n    output: process.stdout\n});\n\nfunction main() {\n    //write your code here\n}\nmain();",
    ts: "import * as readline from 'readline';\r\n\r\nconst stdio = readline.createInterface({\r\n    input: process.stdin,\r\n    output: process.stdout\r\n});\r\n\r\nfunction main(): void {\r\n    //write your code here\r\n}\r\n\r\nmain();\r\n",
    go: 'package main\n\nimport "fmt"\n\nfunc main() {\n  fmt.Println("Hello, World!")\n}',
    java: 'class MainClass {\n    public static void main(String[] args) {\n        \n    }\n}',
};

export const resCode = {
    serverError: 503,
    success: 200,
    accepted: 202,
    created: 201,
    badRequest: 400,
    forbidden: 403,
    notFound: 404,
    found: 302,
};
export interface QuestionInfo {
    id: number;
    competition_id: number;
    title: string;
    type: number;
    position: number;
    statement: string;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
    sample_cases: string;
    sample_sols: string;
    points: number;
    neg_points: number;
    char_limit?: number | null;
    randomize_choices?: boolean;
    correct_count?: number;
    case_sensitive?: boolean;
    test_cases_file?: boolean;
    sol_cases_file?: boolean;
    sol_code_file?: boolean;
    user_answer?: string;

    question_choices?: QuestionChoice[];
    question_verification?: {
        submission: string;
        language: HunterLanguage;
        success: boolean;
    } | null;
    question_materials?: QuestionMaterial[];
    material_ids?: number[];
    results?: result[];
}

export type QuestionMaterial = {
    question_id: number;
    material_id: number;
    position: number;
    material?: MaterialInfo;
    question?: { id: number; title: string | null };
};

export interface MaterialInfo {
    id: number;
    competition_id?: number;
    title: string | null;
    type: number;
    content: string | null;
    file_path: string | null;
    file_size: number | null;
    created_at: Date;
    updated_at: Date;
    linked_count?: number;
    question_materials?: QuestionMaterial[];
}

export const materialTypes = {
    rich_text: 0,
    pdf: 1,
    image: 2,
    audio: 3,
    video: 4,
};

export const materialTypeLabels: Record<number, string> = {
    0: 'Rich text',
    1: 'PDF',
    2: 'Image',
    3: 'Audio',
    4: 'Video',
};

export const materialFileLimits: Record<
    number,
    { max: number; exts: string[] }
> = {
    1: { max: 10 * 1024 * 1024, exts: ['pdf'] },
    2: { max: 5 * 1024 * 1024, exts: ['png', 'jpg', 'jpeg', 'webp', 'gif'] },
    3: { max: 50 * 1024 * 1024, exts: ['mp3', 'wav', 'ogg'] },
    4: { max: 100 * 1024 * 1024, exts: ['mp4', 'webm'] },
};

export interface QuestionChoice {
    id: number;
    text: string;
    question_id: number;
    position: number;
    is_correct: boolean;
    selected?: boolean;
    delete?: boolean;
}

export interface Community {
    id: number;
    name?: string;
    description?: string;
    logo_file_path?: string;
    website_link?: string;
    created_at: Date;
    status: string;
    admin_user_id: number;
    auto_approve_members: boolean;
    is_partner: boolean;
    admin_user?: UserInfo;
    members?: CommunityMember[];
    competitions?: CompetitionInfo[];

    _count?: any;
}

export interface CommunityPermission {
    id: number;
    code: string;
    name: string;
    members?: CommunityMember[];
}

export interface CommunityMember {
    id: number;
    user_id: number;
    community_id: number;
    status: string;
    created_at: Date;
    user?: UserInfo;
    community?: Community;
    permissions?: CommunityPermission[];
}

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
