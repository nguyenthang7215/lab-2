const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

router.get("/list", async (request, response) => {
  try {
    const users = await User.find({}, "_id first_name last_name");
    const photos = await Photo.find({});

    // Build counts for each user
    const userList = users.map((user) => {
      const userId = user._id.toString();

      // Count photos owned by this user
      const photoCount = photos.filter(
        (p) => p.user_id.toString() === userId
      ).length;

      // Count comments authored by this user across all photos
      let commentCount = 0;
      photos.forEach((p) => {
        p.comments.forEach((c) => {
          if (c.user_id && c.user_id.toString() === userId) {
            commentCount++;
          }
        });
      });

      return {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        photoCount: photoCount,
        commentCount: commentCount,
      };
    });

    response.json(userList);
  } catch (err) {
    response.status(500).json({ error: err.message });
  }
});

router.get("/commentsOfUser/:id", async (request, response) => {
  try {
    const userId = request.params.id;

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return response.status(400).json({ error: "User not found" });
    }

    // Find all photos that have comments by this user
    const photos = await Photo.find({ "comments.user_id": userId });

    const comments = [];
    photos.forEach((photo) => {
      photo.comments.forEach((comment) => {
        if (comment.user_id && comment.user_id.toString() === userId) {
          comments.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo_id: photo._id,
            photo_owner_id: photo.user_id,
            file_name: photo.file_name,
          });
        }
      });
    });

    response.json(comments);
  } catch (err) {
    response.status(400).json({ error: "Invalid user id" });
  }
});

router.get("/:id", async (request, response) => {
  try {
    const user = await User.findById(request.params.id, "_id first_name last_name location description occupation");
    if (!user) {
      return response.status(400).json({ error: "User not found" });
    }
    response.json(user);
  } catch (err) {
    response.status(400).json({ error: "Invalid user id" });
  }
});

module.exports = router;