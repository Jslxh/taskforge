const Project = require("../models/project")
const User = require('../models/User')

const createProject  = async(req,res)=>{
    try{
        const {title,description,managerId} = req.body
        if (!title || !managerId){
            return res.status(400).json({msg:"Title and manager are required"})
        }
        const manager = await User.findById(managerId)
        if (!manager || manager.role !== 'manager'){
            return res.status(400).json({msg:'Invalid manager selected'})
        }
        const project = await Project.create({
            title,
            description,
            manager,
            createdBy: req.user._id
        })
        const populatedProject = await Project.findById(project._id)
        .populate('manager', 'name email role')
        .populate('createdBy', 'name email role');

        res.status(201).json({
        msg: 'Project created successfully',
        project: populatedProject,
        });

    }catch(err){
        console.error(err)
        res.status(500).json({msg:err.message})
    }
}

const getProjects = async (req,res) => {
    try{
        let projects
        if (req.user.role === 'admin'){
            projects = await Project.find().populate('manager','name email')    
        } else if(req.user.role === 'manager'){
            projects = await Project.find({manager: req.user._id}).populate('manager','name email')
        } else {
            return res.status(403).json({msg: 'Access denied'})
        }
        res.status(200).json(projects)
    }catch(err){
        console.error(err)
        res.status(500).json({msg:err.message})
    }
}
module.exports = {createProject,getProjects}