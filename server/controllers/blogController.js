const Blog = require("../models/Blog");


// GET ALL BLOGS

const getBlogs = async(req,res)=>{

try{

const blogs = await Blog.find();

res.status(200).json(blogs);


}catch(error){

res.status(500).json({
message:error.message
});

}

};



// GET SINGLE BLOG

const getBlogById = async(req,res)=>{

try{

const blog = await Blog.findById(req.params.id);


if(!blog){

return res.status(404).json({
message:"Blog not found"
});

}


res.status(200).json(blog);


}catch(error){

res.status(500).json({
message:error.message
});

}

};


// CREATE BLOG
const createBlog = async (req, res) => {
  try {
    const { id, title, image, paragraph } = req.body;
    const blog = new Blog({ id, title, image, paragraph });
    const savedBlog = await blog.save();
    res.status(201).json(savedBlog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// UPDATE BLOG
const updateBlog = async (req, res) => {
  try {
    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedBlog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    res.status(200).json(updatedBlog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE BLOG
const deleteBlog = async (req, res) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    if (!deletedBlog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    res.status(200).json({ message: "Blog removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports={
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog
};