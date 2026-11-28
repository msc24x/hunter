import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
    faArrowRight,
    faChartColumn,
    faChartSimple,
    faCheck,
    faPaperPlane,
    faPlay,
    faRotateRight,
    faStar,
    faUserPen,
    faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { ScoresDataService } from 'src/app/services/data/scores-data.service';
import {
    ContestInsights,
    ContestInsightsQuestion,
} from 'src/environments/environment';

type ScoreChartPoint = {
    x: number;
    y: number;
    count: number;
    label: string;
};

@Component({
    selector: 'insights-summary',
    templateUrl: './insights-summary.component.html',
    styleUrls: ['./insights-summary.component.scss'],
})
export class InsightsSummaryComponent implements OnInit {
    refreshIcon = faRotateRight;
    chartIcon = faChartSimple;
    distributionIcon = faChartColumn;
    checkIcon = faCheck;
    arrowIcon = faArrowRight;
    startIcon = faPlay;
    participantsIcon = faUsers;
    submissionsIcon = faPaperPlane;
    scoreIcon = faStar;
    evaluationsIcon = faUserPen;

    readonly scoreGridRatios = [0.25, 0.5, 0.75, 1];

    readonly questionTypes = {
        code: 0,
        mcq: 1,
        fill: 2,
        long: 3,
    } as const;

    @Input({ required: true })
    competitionId!: number;

    @Output()
    inspectQuestion = new EventEmitter<number>();

    insights: ContestInsights | null = null;
    loading = false;
    loadError = '';

    constructor(private scoresDataService: ScoresDataService) {}

    ngOnInit(): void {
        this.fetchInsights();
    }

    fetchInsights() {
        if (!this.competitionId) return;

        this.loading = true;
        this.loadError = '';

        this.scoresDataService
            .getInsights({ comp_id: this.competitionId })
            .subscribe({
                next: (response) => {
                    this.insights = response.body;
                    this.loading = false;
                },
                error: () => {
                    this.loading = false;
                    this.loadError =
                        'Unable to load contest insights right now. Please try refreshing.';
                },
            });
    }

    maxCount(items: Array<{ count: number }>) {
        return items.reduce((max, item) => Math.max(max, item.count), 0);
    }

    maxDistinctUserCount(items: Array<{ distinct_user_count: number }>) {
        return items.reduce(
            (max, item) => Math.max(max, item.distinct_user_count),
            0,
        );
    }

    barWidth(count: number, maxCount: number) {
        if (!maxCount || !count) return 0;
        return Math.max(4, Math.round((count / maxCount) * 100));
    }

    scoreChartPoints(
        distribution: Array<{ label: string; count: number }>,
    ): ScoreChartPoint[] {
        const width = 640;
        const height = 190;
        const horizontalPadding = 34;
        const top = 24;
        const bottom = 42;
        const maximum = this.maxCount(distribution);
        const usableWidth = width - horizontalPadding * 2;
        const usableHeight = height - top - bottom;

        return distribution.map((bucket, index) => {
            const x =
                distribution.length === 1
                    ? width / 2
                    : horizontalPadding +
                      (index * usableWidth) / (distribution.length - 1);
            const ratio = maximum ? bucket.count / maximum : 0;

            return {
                x,
                y: height - bottom - ratio * usableHeight,
                count: bucket.count,
                label: bucket.label,
            };
        });
    }

    scoreChartLinePath(points: ScoreChartPoint[]) {
        if (!points.length) return '';
        if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

        let path = `M ${points[0].x} ${points[0].y}`;

        for (let index = 1; index < points.length; index++) {
            const previous = points[index - 1];
            const current = points[index];
            const midpointX = (previous.x + current.x) / 2;
            path += ` C ${midpointX} ${previous.y}, ${midpointX} ${current.y}, ${current.x} ${current.y}`;
        }

        return path;
    }

    scoreChartAreaPath(points: ScoreChartPoint[]) {
        if (!points.length) return '';

        const baseline = 148;
        const first = points[0];
        const last = points[points.length - 1];
        return `${this.scoreChartLinePath(points)} L ${last.x} ${baseline} L ${first.x} ${baseline} Z`;
    }

    scoreGridY(ratio: number) {
        return 148 - ratio * 124;
    }

    shortScoreLabel(label: string) {
        return label
            .replace(' of total', '')
            .replace('0 pts or less', '≤0')
            .replace('100% or more', '100%+')
            .replace('Negative score', 'Negative')
            .replace('Zero score', 'Zero')
            .replace('Positive score', 'Positive');
    }

    topScoreRange(distribution: Array<{ label: string; count: number }>) {
        const top = distribution.reduce(
            (current, bucket) =>
                bucket.count > current.count ? bucket : current,
            { label: '', count: 0 },
        );

        if (!top.count) return '-';
        return `${this.shortScoreLabel(top.label)} · ${top.count}`;
    }

    participantShare(count: number) {
        const total = this.insights?.overview.participant_count || 0;
        return total ? count / total : 0;
    }

    distributionTone(label: string) {
        const normalized = label.toLowerCase();

        if (
            normalized.includes('negative') ||
            normalized.includes('zero') ||
            normalized.includes('0 pts')
        ) {
            return 'low';
        }

        if (normalized.includes('100') || normalized.includes('positive')) {
            return 'excellent';
        }

        if (normalized.includes('75')) {
            return 'high';
        }

        if (normalized.includes('50')) {
            return 'medium';
        }

        return 'neutral';
    }

    trackByQuestion(_index: number, question: ContestInsightsQuestion) {
        return question.id;
    }

    activateQuestion(question: ContestInsightsQuestion, event?: Event) {
        if (!question.participant_count) return;

        if (event instanceof KeyboardEvent && event.key === ' ') {
            event.preventDefault();
        }

        this.inspect(question);
    }

    inspect(question: ContestInsightsQuestion) {
        this.inspectQuestion.emit(question.id);
    }
}
