const express = require("express");

const router = express.Router();


const {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog
} = require("../controllers/blogController");

router.route("/").post(createBlog).get(getBlogs);
router.route("/:id").get(getBlogById).put(updateBlog).delete(deleteBlog);

module.exports = router;