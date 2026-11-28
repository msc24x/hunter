import express from 'express';

var router = express.Router();

router.use(require('./competition'));
router.use(require('./user'));
router.use(require('./question'));
router.use(require('./login'));
router.use(require('./results'));
router.use(require('./insights'));
router.use(require('./leaderboard'));
router.use(require('./analytics'));
router.use(require('./judge'));
router.use(require('./invites'));
router.use(require('./communities'));
router.use(require('./media'));
router.use(require('./materials'));
router.use(require('./tokens'));
router.use(require('./mcp'));

module.exports = router;
