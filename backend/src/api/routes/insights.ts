import express from 'express';
import Container from 'typedi';
import { resCode } from '../../config/settings';
import { UserInfo } from '../../config/types';
import { DatabaseProvider } from '../../services/databaseProvider';
import { InsightsService } from '../../services/insightsService';
import { Util } from '../../util/util';
import { authenticate, loginRequired } from '../auth';

const router = express.Router();
const client = Container.get(DatabaseProvider).client();
const insightsService = Container.get(InsightsService);

router.get(
    '/competitions/:id/insights',
    authenticate,
    loginRequired,
    async (req, res) => {
        const competitionId = parseInt(req.params.id);
        const user: UserInfo = res.locals.user;

        if (isNaN(competitionId)) {
            Util.sendResponse(res, resCode.badRequest);
            return;
        }

        try {
            const competition = await client.competitions.findFirst({
                where: {
                    id: competitionId,
                    deleted_at: null,
                },
                select: {
                    host_user_id: true,
                },
            });

            if (!competition) {
                Util.sendResponse(res, resCode.notFound);
                return;
            }

            if (competition.host_user_id !== user.id) {
                Util.sendResponse(res, resCode.forbidden);
                return;
            }

            const insights =
                await insightsService.getCompetitionInsights(competitionId);
            Util.sendResponseJson(res, resCode.success, insights);
        } catch (err: any) {
            Util.sendResponse(res, resCode.serverError, err?.message || err);
        }
    },
);

module.exports = router;
