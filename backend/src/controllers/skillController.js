const Skill = require('../models/Skill');

exports.getAllSkills = async (req, res) => {
  try {
    const skills = await Skill.find().sort({ name: 1 });
    res.json({
      success: true,
      skills
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch skills',
      error: error.message
    });
  }
};

exports.addSkill = async (req, res) => {
  try {
    const { name, category } = req.body;
    
    const existingSkill = await Skill.findOne({ name });
    if (existingSkill) {
      return res.status(400).json({
        success: false,
        message: 'Skill already exists'
      });
    }

    const skill = new Skill({
      name,
      category
    });
    await skill.save();
    
    res.status(201).json({
      success: true,
      message: 'Skill added successfully',
      skill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add skill',
      error: error.message
    });
  }
};