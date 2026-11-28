import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { faClock, faLightbulb } from '@fortawesome/free-regular-svg-icons';
import {
    faBolt,
    faCheckDouble,
    faFileCsv,
    faRankingStar,
    faUserPen,
    faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons';
import { AuthService } from 'src/app/services/auth/auth.service';
import { CompetitionsDataService } from 'src/app/services/competitions-data/competitions-data.service';
import { ScoresDataService } from 'src/app/services/data/scores-data.service';
import {
    CompetitionInfo,
    QuestionInfo,
    result,
    UserInfo,
} from 'src/environments/environment';

@Component({
    selector: 'app-insights',
    templateUrl: './insights.component.html',
    styleUrls: ['./insights.component.scss'],
})
export class InsightsComponent {
    rankIcon = faRankingStar;
    InsightsIcon = faWandMagicSparkles;
    evalIcon = faUserPen;
    fileIcon = faFileCsv;
    clockIcon = faClock;
    checkedIcon = faCheckDouble;
    bulbIcon = faLightbulb;
    boltIcon = faBolt;
    competition_id: number = -1;
    loading = false;

    isAuthenticated: boolean = false;
    user = {} as UserInfo;

    panels = [
        { key: 'insights', title: 'Insights', icon: this.InsightsIcon },
        { key: 'scoreboard', title: 'Scoreboard', icon: this.rankIcon },
        { key: 'evaluations', title: 'Evaluations', icon: this.evalIcon },
    ] as const;

    currentPanel = 0;

    questionSelected = -1;

    @Input({ required: true })
    competitionInfo!: CompetitionInfo;

    evaluations: result[] | null = null;

    selectedEvaluation: result | null = null;

    errors: any = {};

    popups = {
        question: false,
    };

    constructor(
        private router: Router,
        private activatedRoute: ActivatedRoute,
        private authService: AuthService,
        private competitionsData: CompetitionsDataService,
        private scoresData: ScoresDataService,
        private datePipe: DatePipe,
        private titleService: Title,
        private snackBar: MatSnackBar
    ) {
        titleService.setTitle('Build - Hunter');

        this.competition_id = parseInt(
            this.activatedRoute.snapshot.paramMap.get('competition_id') || ''
        );

        this.authService.isAuthenticated.subscribe((isAuth) => {
            this.user = this.authService.user;
            this.isAuthenticated = isAuth;
        });
    }

    ngOnDestroy(): void {
        document
            .getElementsByTagName('bottom-app-bar')[0]
            .classList.remove('hidden');

        window.onbeforeunload = null;
    }

    ngOnInit(): void {
        window.scroll(0, 0);

        this.activatedRoute.paramMap.subscribe((params) => {
            if (this.competitionInfo?.id) {
                this.applyRouteTab(params.get('tab'));
            }
        });

        if (!this.isAuthenticated) {
            this.loading = true;
            this.authService.authenticate_credentials().subscribe(
                (res) => {
                    if (res.status == 202) {
                        const body = res.body as UserInfo;
                        this.user = body;
                        this.authService.user = this.user;
                        this.authService.isAuthenticated.next(true);
                        this.loading = false;
                        this.fetchQuestions();
                    }
                },
                (err) => {
                    this.loading = false;
                    this.router.navigate(['/home']);
                }
            );
        } else {
            this.fetchQuestions();
        }
    }

    fetchQuestions() {
        this.loading = true;
        this.competitionsData
            .getQuestions({ competition_id: this.competition_id })
            .subscribe((res) => {
                if (res.body) {
                    this.competitionInfo = res.body as CompetitionInfo;
                    this.loading = false;

                    if (this.competitionInfo.host_user_id !== this.user.id) {
                        this.router.navigate(['/editor/workbench']);
                        return;
                    }

                    this.applyRouteTab(
                        this.activatedRoute.snapshot.paramMap.get('tab')
                    );
                }
            });
    }

    private applyRouteTab(tab: string | null) {
        const panelIndex = this.panels.findIndex((panel) => panel.key === tab);

        if (panelIndex < 0) {
            this.router.navigate(
                ['/editor', this.competitionInfo.id, 'data', 'insights'],
                { replaceUrl: true }
            );
            return;
        }

        this.selectPanel(panelIndex);
        this.titleService.setTitle(
            `${this.panels[panelIndex].title} - ${
                this.competitionInfo.title || 'Competition'
            }`
        );
    }

    getSelectedQues(): QuestionInfo | null {
        if (this.questionSelected === -1) {
            return null;
        }

        return this.competitionInfo.questions?.[this.questionSelected] || null;
    }

    inspectQuestion(questionId: number) {
        const questionIndex =
            this.competitionInfo.questions?.findIndex(
                (question) => question.id === questionId,
            ) ?? -1;

        if (questionIndex < 0) return;

        this.questionSelected = questionIndex;
        this.router
            .navigate([
                '/editor',
                this.competitionInfo.id,
                'data',
                'scoreboard',
            ])
            .then(() => {
                setTimeout(() => {
                    document
                        .getElementById('individual-results')
                        ?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                        });
                });
            });
    }

    selectPanel(index: number) {
        this.currentPanel = index;

        if (this.currentPanel === 2) {
            this.fetchEvaluations();
        }
    }

    fetchEvaluations() {
        this.scoresData
            .getEvaluations({
                comp_id: this.competitionInfo.id,
            })
            .subscribe((response) => {
                this.evaluations = response.body as result[];
            });
    }

    timeToRead() {
        return Math.round(
            (this.selectedEvaluation?.submission?.trim()?.split(' ')?.length ||
                0) / 200
        );
    }

    updateEvaluation() {
        delete this.errors.result;
        this.loading = true;
        this.scoresData
            .updateEvaluation({
                comp_id: this.competitionInfo.id,
                id: this.selectedEvaluation?.id!,
                points: this.selectedEvaluation?.result || 0,
            })
            .subscribe(
                (response) => {
                    this.snackBar.open(
                        'Your evaluation has been submitted successfully'
                    );
                    this.loading = false;
                },
                (error) => {
                    this.errors = error.error;
                    this.loading = false;
                }
            );
    }
}
