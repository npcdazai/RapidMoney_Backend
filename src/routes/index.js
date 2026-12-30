const express = require("express");
const router = express.Router();
const authRoutes = require("./auth");
const attachmentRoutes = require("./attachment");
const cmsRoutes = require('./cms');
const blogRoutes = require('./blog');
const blogCategoryRoutes = require('./blogCategory');
const tagRoutes = require('./tag');
const roleRoutes = require('./role');
const permissionRoutes = require('./permission');
const activityLogRoutes = require('./activityLog');
const themeRoutes = require('./theme');

router.use("/auth", authRoutes);
router.use("/attachment", attachmentRoutes);
router.use('/cms', cmsRoutes);
router.use('/blog', blogRoutes);
router.use('/blog-category', blogCategoryRoutes);
router.use('/tag', tagRoutes);
router.use('/role', roleRoutes);
router.use('/permission', permissionRoutes);
router.use('/activity-logs', activityLogRoutes);
router.use('/theme', themeRoutes);

router.get("/", (req, res) => {
  res.json({ message: "Rapid Money backend is running!" });
});

module.exports = router;
    