const { Blog, Tag, BlogCategory, User } = require("../../models");
const { Op } = require("sequelize");
const response = require("../utils/response");
const axios = require("axios");
const messages = require("../utils/messages");

exports.createBlog = async (req, res) => {
  try {
    const {
      title,
      description,
      status = "Visible",
      featuredImg,
      seo,
      authId,
      tags = [],
      categoryId,
      relatedBlogs = [],
      publishedAt,
    } = req.body;
    if (!title || !description || !authId || !categoryId) {
      return res
        .status(400)
        .json(
          response.error(
            messages.BLOG_REQUIRED_FIELDS,
            400
          )
        );
    }
    // Unique slug validation
    if (seo && seo.slug) {
      const existing = await Blog.findOne({ where: { "seo.slug": seo.slug } });
      if (existing) {
        return res.status(400).json(response.error(messages.BLOG_SLUG_EXISTS, 400));
      }
    }
    // Handle tags: create if not exist, store as array of names
    let tagNames = Array.isArray(tags) ? tags : [];
    for (const tagName of tagNames) {
      if (tagName && typeof tagName === "string") {
        await Tag.findOrCreate({ where: { name: tagName.trim() } });
      }
    }
    // Create blog
    const blog = await Blog.create({
      title,
      description,
      status,
      featuredImg,
      seo,
      authId,
      tags: tagNames,
      categoryId,
      relatedBlogs,
      publishedAt: publishedAt || new Date(),
    });
    
    // Call Next.js webhook to revalidate cache for new blog
    try {
      const frontendUrl = process.env.FRONTEND_SITE_URL;
      const cacheSecret = process.env.CACHE_REVALIDATE_SECRET;
      const slug = blog.seo && blog.seo.slug ? blog.seo.slug : null;
      
      if (frontendUrl && cacheSecret && slug) {
        const webhookUrl = `${frontendUrl}/api/revalidate`;
        
        // Revalidate specific blog page
        // const blogWebhookData = {
        //   secret: cacheSecret,
        //   path: `/blogs/${slug}`,
        // };
        
        // Revalidate blogs listing page
        const blogsWebhookData = {
          secret: cacheSecret,
          path: `/blogs`,
        };
        
        // Call both webhooks
        await Promise.all([
          // axios.post(webhookUrl, blogWebhookData, {
          //   headers: { "Content-Type": "application/json" },
          //   timeout: 5000,
          // }),
          axios.post(webhookUrl, blogsWebhookData, {
            headers: { "Content-Type": "application/json" },
            timeout: 5000,
          }),
        ]);
        
        console.log(`Cache revalidated for paths: /blogs/${slug} and /blogs`);
      } else {
        console.warn(
          "FRONTEND_SITE_URL, CACHE_REVALIDATE_SECRET, or blog slug not configured, skipping cache revalidation"
        );
      }
    } catch (webhookError) {
      console.error("Webhook call failed:", webhookError.message);
      // Don't fail the main request if webhook fails
    }
    
    res
      .status(201)
      .json(response.success(blog, messages.BLOG_CREATED, 201));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      status,
      featuredImg,
      seo,
      authId,
      tags,
      categoryId,
      relatedBlogs,
      publishedAt,
    } = req.body;
    const blog = await Blog.findByPk(id);
    if (!blog) {
      return res.status(404).json(response.error(messages.BLOG_NOT_FOUND, 404));
    }
    // Unique slug validation if slug is changed
    if (seo && seo.slug && (!blog.seo || blog.seo.slug !== seo.slug)) {
      const existing = await Blog.findOne({
        where: { "seo.slug": seo.slug, id: { [Op.ne]: id } },
      });
      if (existing) {
        return res.status(400).json(response.error(messages.BLOG_SLUG_EXISTS, 400));
      }
    }
    if (title !== undefined) blog.title = title;
    if (description !== undefined) blog.description = description;
    if (status !== undefined) blog.status = status;
    if (featuredImg !== undefined) blog.featuredImg = featuredImg;
    if (seo !== undefined) blog.seo = seo;
    if (authId !== undefined) blog.authId = authId;
    if (categoryId !== undefined) blog.categoryId = categoryId;
    if (tags !== undefined) {
      let tagNames = Array.isArray(tags) ? tags : [];
      for (const tagName of tagNames) {
        if (tagName && typeof tagName === "string") {
          await Tag.findOrCreate({ where: { name: tagName.trim() } });
        }
      }
      blog.tags = tagNames;
    }
    if (relatedBlogs !== undefined) blog.relatedBlogs = relatedBlogs;
    if (publishedAt !== undefined) blog.publishedAt = publishedAt;
    await blog.save();

    // Call Next.js webhook to revalidate cache
    try {
      const frontendUrl = process.env.FRONTEND_SITE_URL;
      const cacheSecret = process.env.CACHE_REVALIDATE_SECRET;
      const slug = blog.seo && blog.seo.slug ? blog.seo.slug : null;
      if (frontendUrl && cacheSecret && slug) {
        const webhookUrl = `${frontendUrl}/api/revalidate`;
        // Revalidate specific blog page
        const blogWebhookData = {
          secret: cacheSecret,
          path: `/blogs/${slug}`,
        };
        
        // Revalidate blogs listing page
        const blogsWebhookData = {
          secret: cacheSecret,
          path: `/blogs`,
        };
        
        // Call both webhooks
        await Promise.all([
          axios.post(webhookUrl, blogWebhookData, {
            headers: { "Content-Type": "application/json" },
            timeout: 5000,
          }),
          axios.post(webhookUrl, blogsWebhookData, {
            headers: { "Content-Type": "application/json" },
            timeout: 5000,
          }),
        ]);
        
        console.log(`Cache revalidated for paths: /blogs/${slug} and /blogs`);
      } else {
        console.warn(
          "FRONTEND_SITE_URL, CACHE_REVALIDATE_SECRET, or blog slug not configured, skipping cache revalidation"
        );
      }
    } catch (webhookError) {
      console.error("Webhook call failed:", webhookError.message);
      // Don't fail the main request if webhook fails
    }

    res
      .status(200)
      .json(response.success(blog, messages.BLOG_UPDATED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.listBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", status } = req.query;
    const offset = (page - 1) * limit;
    const { Op } = require("sequelize");
    // Build where clause for search
    const whereClause = search
      ? {
          [Op.or]: [
            { title: { [Op.iLike]: `%${search}%` } },
            { description: { [Op.iLike]: `%${search}%` } },
            { tags: { [Op.contains]: [search] } },
          ],
        }
      : {};
    if (status) {
      whereClause.status = status;
    }
    const { count, rows: blogs } = await Blog.findAndCountAll({
      where: whereClause,
      order: [["publishedAt", "DESC"]],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
    const totalPages = Math.ceil(count / limit);
    res.status(200).json(
      response.success(
        {
          data: blogs,
          pagination: {
            total: count,
            currentPage: parseInt(page),
            totalPages,
            limit: parseInt(limit),
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
          },
        },
        "Blogs fetched successfully",
        200
      )
    );
  } catch (err) {
    res.status(400).json(response.error(err.message, 400));
  }
};

exports.getBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findByPk(id);
    if (!blog) {
      return res.status(404).json(response.error(messages.BLOG_NOT_FOUND, 404));
    }
    res
      .status(200)
      .json(response.success(blog, messages.BLOG_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findByPk(id);
    if (!blog) {
      return res.status(404).json(response.error(messages.BLOG_NOT_FOUND, 404));
    }
    
    // Store blog title for activity logging
    const blogTitle = blog.title;
    
    await blog.destroy();
    
    // Return the deleted blog title so middleware can capture it
    res
      .status(200)
      .json(response.success({ deletedBlog: { id, title: blogTitle } }, messages.BLOG_DELETED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.publicListBlogs = async (req, res) => {
  try {
    let { page = 1, limit = 10, category } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    const { Blog, User, BlogCategory } = require("../../models");
    // Build include and where for categorySlug
    let include = [
      {
        model: User,
        as: "author",
        attributes: ["id", "firstName", "lastName", "profileImg"],
      },
      {
        model: BlogCategory,
        as: "category",
        attributes: ["id", "name", "slug", "seo"],
      },
    ];
    let where = { status: "Visible" };
    if (category) {
      include[1].where = { slug: category };
    }
    // If limit is -1, return all blogs (no pagination)
    if (limit === -1) {
      const blogs = await Blog.findAll({
        where,
        include,
        order: [["publishedAt", "DESC"]],
      });
      return res.status(200).json(
        response.success(
          {
            data: blogs,
            pagination: null,
          },
          "Blogs fetched successfully",
          200
        )
      );
    }
    const { count, rows: blogs } = await Blog.findAndCountAll({
      where,
      include,
      order: [["publishedAt", "DESC"]],
      limit,
      offset: (page - 1) * limit,
    });
    const totalPages = Math.ceil(count / limit);
    res.status(200).json(
      response.success(
        {
          data: blogs,
          pagination: {
            total: count,
            currentPage: page,
            totalPages,
            limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
          },
        },
        "Blogs fetched successfully",
        200
      )
    );
  } catch (err) {
    res.status(400).json(response.error(err.message, 400));
  }
};

exports.publicGetBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    // Find the blog by slug and status Visible
    const blog = await Blog.findOne({
      where: { "seo.slug": slug, status: "Visible" },
      include: [
        {
          model: User,
          as: "author",
          attributes: ["id", "firstName", "lastName", "profileImg", "bio"],
        },
        {
          model: BlogCategory,
          as: "category",
          attributes: ["id", "name", "slug", "seo"],
        },
      ],
    });
    if (!blog) {
      return res.status(404).json(response.error("Blog not found", 404));
    }
    // Correct next/previous logic for DESC order
    const nextBlog = await Blog.findOne({
      where: {
        status: "Visible",
        publishedAt: { [Op.lt]: blog.publishedAt },
      },
      order: [["publishedAt", "DESC"]],
      attributes: ["seo"],
    });
    const prevBlog = await Blog.findOne({
      where: {
        status: "Visible",
        publishedAt: { [Op.gt]: blog.publishedAt },
      },
      order: [["publishedAt", "ASC"]],
      attributes: ["seo"],
    });
    // Fetch related blogs details
    let relatedBlogsDetails = [];
    if (Array.isArray(blog.relatedBlogs) && blog.relatedBlogs.length > 0) {
      relatedBlogsDetails = await Blog.findAll({
        where: { id: blog.relatedBlogs },
        attributes: [
          "id",
          "title",
          "seo",
          "featuredImg",
          "createdAt",
          "updatedAt",
          "publishedAt",
        ],
        include: [
          {
            model: User,
            as: "author",
            attributes: ["id", "firstName", "lastName", "profileImg", "bio"],
          },
        ],
      });
    }
    res.status(200).json(
      response.success(
        {
          ...blog.toJSON(),
          hasNext: !!nextBlog,
          hasPrevious: !!prevBlog,
          nextSlug: nextBlog && nextBlog.seo ? nextBlog.seo.slug : null,
          previousSlug: prevBlog && prevBlog.seo ? prevBlog.seo.slug : null,
          relatedBlogsDetails,
        },
        "Blog fetched successfully",
        200
      )
    );
  } catch (err) {
    res.status(400).json(response.error(err.message, 400));
  }
};
