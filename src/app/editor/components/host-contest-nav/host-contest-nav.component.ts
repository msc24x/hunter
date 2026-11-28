import { Component, Input, ViewChild } from '@angular/core';
import { MatTabChangeEvent, MatTabGroup } from '@angular/material/tabs';
import { Router } from '@angular/router';
import {
    faArrowUpRightFromSquare,
    faCube,
    faEye,
    faRankingStar,
    faUserPen,
    faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons';

export type HostContestNavKey =
    'editor' | 'participation' | 'insights' | 'scoreboard' | 'evaluations';

@Component({
    selector: 'contest-host-nav',
    templateUrl: './host-contest-nav.component.html',
    styleUrls: ['./host-contest-nav.component.scss'],
})
export class HostContestNavComponent {
    editorIcon = faCube;
    insightsIcon = faWandMagicSparkles;
    scoreboardIcon = faRankingStar;
    evaluationsIcon = faUserPen;
    participationIcon = faEye;
    linkIcon = faArrowUpRightFromSquare;

    private readonly tabKeys: HostContestNavKey[] = [
        'editor',
        'insights',
        'scoreboard',
        'evaluations',
        'participation',
    ];

    @Input({ required: true })
    competitionId!: number;

    @Input({ required: true })
    active!: HostContestNavKey;

    @ViewChild(MatTabGroup)
    tabGroup?: MatTabGroup;

    constructor(private router: Router) {}

    get selectedIndex() {
        return this.tabKeys.indexOf(this.active);
    }

    showsRedirectIcon(key: HostContestNavKey) {
        if (key === this.active) return false;

        return (
            this.active === 'editor' ||
            this.active === 'participation' ||
            key === 'editor' ||
            key === 'participation'
        );
    }

    onTabChange(event: MatTabChangeEvent) {
        const key = this.tabKeys[event.index];

        if (!key || key === this.active) {
            return;
        }

        const commands =
            key === 'participation'
                ? ['/compete', 'p', this.competitionId]
                : key === 'editor'
                  ? ['/editor', this.competitionId]
                  : ['/editor', this.competitionId, 'data', key];

        void this.router.navigate(commands).then((navigated) => {
            if (!navigated && this.tabGroup) {
                this.tabGroup.selectedIndex = this.selectedIndex;
            }
        });
    }
}
