// controllers/projectcontroller.js
const mongoose = require("mongoose");
const Project = require("../models/project");
const JoinRequest = require("../models/joinrequest");
const Notification = require("../models/notification");
const UserFollow = require("../models/userfollow");

let FollowModel;
try {
  FollowModel = require("../models/follow"); // optional if exists
} catch (_) {
  FollowModel = null;
}

// Helpers
const isValidId = (id) => mongoose.isValidObjectId(id);
const MAX_MEMBERS = 6;

/**
 * Create project
 */
exports.createProject = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const {
      title,
      description = "",
      githubLink = "",
      otherLinks: otherLinksRaw,
      status = "active",
      visibility = "public",
      tags: tagsRaw,
    } = req.body;

    if (!title || !title.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Title is required" });
    }

    let otherLinks = [];
    if (Array.isArray(otherLinksRaw)) {
      otherLinks = otherLinksRaw;
    } else if (typeof otherLinksRaw === "string" && otherLinksRaw.trim()) {
      otherLinks = otherLinksRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    let tags = [];
    if (Array.isArray(tagsRaw)) {
      tags = tagsRaw;
    } else if (typeof tagsRaw === "string" && tagsRaw.trim()) {
      tags = tagsRaw.split(",").map((s) => s.trim()).filter(Boolean);
    }

    const photo = req.file ? `/uploads/${req.file.filename}` : "";

    const doc = await Project.create({
      title: title.trim(),
      description,
      creator_id: userId,
      status,
      visibility,
      photo,
      githubLink,
      otherLinks,
      tags,
      members: [userId],
    });

    return res.json({ success: true, project: doc });
  } catch (e) {
    console.error("createProject error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * My projects
 */
exports.getMyProjects = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const projects = await Project.find({
      $or: [{ creator_id: userId }, { members: userId }],
    }).sort({ createdAt: -1 });

    return res.json({ success: true, projects });
  } catch (e) {
    console.error("getMyProjects error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * List all public projects
 */
exports.listAll = async (_req, res) => {
  try {
    const projects = await Project.find({ visibility: "public" })
      .sort({ createdAt: -1 })
      .limit(80);
    return res.json({ success: true, projects });
  } catch (e) {
    console.error("listAll error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * Get project by ID
 */
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid project id" });
    }

    const proj = await Project.findById(id)
      .populate("creator_id", "name email profile_picture")
      .populate("members", "name email profile_picture");

    if (!proj)
      return res.status(404).json({ success: false, message: "Not found" });

    return res.json({ success: true, project: proj });
  } catch (e) {
    console.error("getById error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * Get projects by user
 */
exports.getByUser = async (req, res) => {
  try {
    const viewerId = req.user?.userId;
    const { userId } = req.params;

    if (!isValidId(userId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user id" });
    }

    let query;
    if (viewerId && viewerId === userId) {
      query = { $or: [{ creator_id: userId }, { members: userId }] };
    } else {
      query = {
        $or: [
          { $and: [{ creator_id: userId }, { visibility: "public" }] },
          { members: viewerId },
        ],
      };
    }

    const projects = await Project.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, projects });
  } catch (e) {
    console.error("getByUser error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * Request to join project
 */
exports.requestJoin = async (req, res) => {
  try {
    const requesterId = req.user?.userId;
    const { id } = req.params;

    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid project id" });
    }

    const project = await Project.findById(id);
    if (!project)
      return res.status(404).json({ success: false, message: "Project not found" });

    if (project.members.some((m) => String(m) === String(requesterId))) {
      return res
        .status(400)
        .json({ success: false, message: "You are already a member" });
    }

    if (project.members.length >= MAX_MEMBERS) {
      return res
        .status(400)
        .json({ success: false, message: "Member limit reached" });
    }

    const existing = await JoinRequest.findOne({
      project: id,
      requester: requesterId,
      status: "pending",
    });
    if (existing) {
      return res.json({ success: true, message: "Request already pending" });
    }

    const jr = await JoinRequest.create({
      project: id,
      requester: requesterId,
      status: "pending",
    });

    await Notification.create({
      user_id: project.creator_id,
      actor_id: requesterId,
      type: "project_join_request",
      ref_type: "project",
      ref_id: project._id,
      message: "Someone requested to join your project",
      is_read: false,
      created_at: new Date(),
    });

    return res.json({ success: true, request: jr });
  } catch (e) {
    console.error("requestJoin error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * List join requests
 */
exports.listJoinRequests = async (req, res) => {
  try {
    const ownerId = req.user?.userId;
    const { id } = req.params;

    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid project id" });
    }

    const project = await Project.findById(id);
    if (!project)
      return res.status(404).json({ success: false, message: "Project not found" });
    if (String(project.creator_id) !== String(ownerId)) {
      return res
        .status(403)
        .json({ success: false, message: "Only owner can see requests" });
    }

    const items = await JoinRequest.find({ project: id, status: "pending" })
      .populate("requester", "name email profile_picture")
      .sort({ createdAt: -1 });

    return res.json({ success: true, requests: items });
  } catch (e) {
    console.error("listJoinRequests error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * Respond to join request
 */
exports.respondJoinRequest = async (req, res, action) => {
  try {
    const ownerId = req.user?.userId;
    const { requestId } = req.params;

    if (!isValidId(requestId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid request id" });
    }

    const jr = await JoinRequest.findById(requestId);
    if (!jr)
      return res.status(404).json({ success: false, message: "Request not found" });

    const project = await Project.findById(jr.project);
    if (!project)
      return res.status(404).json({ success: false, message: "Project not found" });
    if (String(project.creator_id) !== String(ownerId)) {
      return res
        .status(403)
        .json({ success: false, message: "Only owner can decide" });
    }

    if (action === "accept") {
      if (project.members.length >= MAX_MEMBERS) {
        return res
          .status(400)
          .json({ success: false, message: "Member limit reached" });
      }
      if (!project.members.some((m) => String(m) === String(jr.requester))) {
        project.members.push(jr.requester);
        await project.save();
      }
      jr.status = "accepted";
      await jr.save();

      await Notification.create({
        user_id: jr.requester,
        actor_id: ownerId,
        type: "project_join_accepted",
        ref_type: "project",
        ref_id: project._id,
        message: "Your join request was accepted",
        is_read: false,
        created_at: new Date(),
      });

      return res.json({ success: true, message: "Accepted", project });
    } else {
      jr.status = "rejected";
      await jr.save();

      await Notification.create({
        user_id: jr.requester,
        actor_id: ownerId,
        type: "project_join_rejected",
        ref_type: "project",
        ref_id: project._id,
        message: "Your join request was rejected",
        is_read: false,
        created_at: new Date(),
      });

      return res.json({ success: true, message: "Rejected" });
    }
  } catch (e) {
    console.error("respondJoinRequest error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * Feed from people I follow
 */
exports.feedFromFollowing = async (req, res) => {
  try {
    const me = req.user?.userId;

    let followingIds = await UserFollow.find({ follower: me }).distinct(
      "following"
    );

    if ((!followingIds || followingIds.length === 0) && FollowModel) {
      followingIds = await FollowModel.find({
        follower: me,
        status: "accepted",
      }).distinct("following");
    }

    const projects = await Project.find({
      creator_id: { $in: followingIds },
      visibility: "public",
    })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.json({ success: true, projects });
  } catch (e) {
    console.error("feedFromFollowing error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * Update project
 */
exports.updateProject = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid project id" });
    }

    const proj = await Project.findById(id);
    if (!proj)
      return res.status(404).json({ success: false, message: "Not found" });
    if (String(proj.creator_id) !== String(userId)) {
      return res
        .status(403)
        .json({ success: false, message: "Only owner can update" });
    }

    const allowed = [
      "title",
      "description",
      "status",
      "visibility",
      "githubLink",
      "otherLinks",
      "tags",
    ];
    allowed.forEach((k) => {
      if (k in req.body) proj[k] = req.body[k];
    });

    if (req.file) {
      proj.photo = `/uploads/${req.file.filename}`;
    }

    await proj.save();
    return res.json({ success: true, project: proj });
  } catch (e) {
    console.error("updateProject error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * Delete project
 */
exports.deleteProject = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid project id" });
    }

    const proj = await Project.findById(id);
    if (!proj)
      return res.status(404).json({ success: false, message: "Not found" });
    if (String(proj.creator_id) !== String(userId)) {
      return res
        .status(403)
        .json({ success: false, message: "Only owner can delete" });
    }

    await proj.deleteOne();
    return res.json({ success: true });
  } catch (e) {
    console.error("deleteProject error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};
