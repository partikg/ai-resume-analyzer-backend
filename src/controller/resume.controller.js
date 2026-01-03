const pdfParse = require("pdf-parse");
const fs = require("fs");
const split = require('split-string');
const { match } = require("assert");

const skills = ['Python', 'Java', 'JavaScript', 'C++', 'C#', 'Ruby', 'Swift', 'Go', 'PHP', 'HTML', 'CSS', 'SQL', 'R', 'Front-End Development', 'Back-End Development', 'Full-Stack Development', 'Responsive Design', 'React', 'Angular', 'Vue.js', 'Node.js', 'WordPress', 'Data Analysis', 'Big Data', 'Data Mining', 'Machine Learning', 'Artificial Intelligence (AI)', 'Data Structures', 'Database Management (MySQL, PostgreSQL)', 'Data Warehousing', 'Salesforce', 'HubSpot', 'Zoho', 'Freshsales'];

const skillWeights = {
    "Python": 5,
    "Java": 4,
    "JavaScript": 5,
    "C++": 3,
    "C#": 3,
    "Ruby": 2,
    "Swift": 3,
    "Go": 3,
    "PHP": 2,
    "HTML": 5,
    "CSS": 5,
    "SQL": 5,
    "R": 3,
    "Front-End Development": 4,
    "Back-End Development": 4,
    "Full-Stack Development": 5,
    "Responsive Design": 4,
    "React": 5,
    "Angular": 4,
    "Vue.js": 3,
    "Node.js": 4,
    "WordPress": 3,
    "Data Analysis": 5,
    "Big Data": 4,
    "Data Mining": 4,
    "Machine Learning": 5,
    "Artificial Intelligence (AI)": 5,
    "Data Structures": 5,
    "Database Management (MySQL, PostgreSQL)": 4,
    "Data Warehousing": 3,
    "Salesforce": 3,
    "HubSpot": 2,
    "Zoho": 2,
    "Freshsales": 2
}

exports.upload = async (req, res) => {

    try {
        const filePath = req.file.path;
        const pdfUrl = `http://localhost:3000/${filePath}`;
        const pdfBuffer = fs.readFileSync(filePath);

        const data = await pdfParse(pdfBuffer);
        const extractedText = data.text;

        // fs.unlinkSync(filePath);

        // jd
        const jd = req.body.jd;
        const jdText = jd.toLowerCase();

        const companyName = req.body.company;
        const jobTitle = req.body.jobTitle;

        // resume
        const resumeText = extractedText.toLowerCase();
        const matchedSkillsCount = {};
        let percentage = 0;

        skills.forEach(skill => {
            const skillLower = skill.toLowerCase();
            const escapedSkill = skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const pattern = new RegExp(`\\b${escapedSkill}\\b`, 'g');

            const matches = resumeText.match(pattern);

            const count = matches ? matches.length : 0;

            if (count > 0) {
                matchedSkillsCount[skill] = count;
            }

        });

        // jd
        const jdmatchedSkillsCount = {};
        skills.forEach(skill => {
            const skillLower = skill.toLowerCase();
            const escapedSkill = skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const pattern = new RegExp(`\\b${escapedSkill}\\b`, 'g');

            const jdmatches = jdText.match(pattern);

            const jdcount = jdmatches ? jdmatches.length : 0;

            if (jdcount > 0) {
                jdmatchedSkillsCount[skill] = jdcount;
            }

        });

        // percentage
        const matchedCount = Object.keys(matchedSkillsCount).length;
        const totalSkills = skills.length;
        percentage = (matchedCount / totalSkills) * 100;

        // match and missing skills
        const matchedSkills = {};
        const missingSkills = {};
        Object.keys(jdmatchedSkillsCount).forEach(skill => {

            if (matchedSkillsCount[skill]) {
                matchedSkills[skill] = jdmatchedSkillsCount[skill];
            }
            else {
                missingSkills[skill] = jdmatchedSkillsCount[skill];
            }

        });

        // weighted score
        let sumMatchedWeights = 0;
        let sumJDWeights = 0;

        Object.keys(matchedSkills).forEach(skill => {
            sumMatchedWeights += skillWeights[skill] || 1;
        });

        Object.keys(jdmatchedSkillsCount).forEach(skill => {
            sumJDWeights += skillWeights[skill] || 1;
        });

        const weightedScore = sumJDWeights > 0 ? (sumMatchedWeights / sumJDWeights) * 100 : 0;


        // ats score = matchedweight/totaljdweight * 100
        let matchedWeight = 0;
        let totalJDWeight = 0;

        Object.keys(jdmatchedSkillsCount).forEach(skill => {
            totalJDWeight += skillWeights[skill];
            if (matchedSkills[skill]) {
                matchedWeight += skillWeights[skill];
            }
        })

        const atsScore = Math.round((matchedWeight / totalJDWeight) * 100)

        // skillsScore
        const totalJDSkills = Object.keys(jdmatchedSkillsCount).length;
        const matchedSkillCount = Object.keys(matchedSkills).length;

        const skillsScore = totalJDSkills > 0
            ? Math.round((matchedSkillCount / totalJDSkills) * 100)
            : 0;



        // contentscore
        const words = resumeText.split(/\s+/).length;

        let wordscore = words > 500 ? 40 : words > 200 ? 30 : 15;

        const bulletCount = (resumeText.match(/•|-|\*/g) || []).length;
        let bulletScore = bulletCount > 10 ? 30 : bulletCount > 5 ? 20 : 10;

        const actionVerbs = ["developed", "built", "designed", "implemented", "led"];
        let actionCount = actionVerbs.filter(v => resumeText.includes(v)).length;
        let actionScore = Math.min(actionCount * 6, 30);

        const contentScore = Math.min(wordscore + bulletScore + actionScore, 100);

        // structure score
        const sections = [
            "education",
            "experience",
            "skills",
            "projects",
            "certifications"
        ];

        let structureScore = 0;

        sections.forEach(section => {
            if (resumeText.includes(section)) {
                structureScore += 15;
            }
        });

        if (resumeText.match(/•|-|\*/)) {
            structureScore += 10;
        }

        if (resumeText.match(/\n[A-Z ]{5,}\n/)) {
            structureScore += 10;
        }

        structureScore = Math.min(structureScore, 100);


        // toneScore
        let toneScore = 100;

        const passivePhrases = [
            "was responsible for",
            "worked on",
            "helped with"
        ];

        passivePhrases.forEach(p => {
            if (resumeText.includes(p)) {
                toneScore -= 10;
            }
        });

        const buzzwords = ["hardworking", "passionate", "team player"];
        buzzwords.forEach(b => {
            if (resumeText.includes(b)) {
                toneScore -= 5;
            }
        });

        toneScore = Math.max(toneScore, 50);


        // overallScore
        const overallScore = Math.round(
            atsScore * 0.4 +
            skillsScore * 0.25 +
            contentScore * 0.2 +
            structureScore * 0.1 +
            toneScore * 0.05
        );


        // need improvements
        const improvements = [];

        Object.keys(missingSkills).forEach(skill => {
            improvements.push(`Add missing skill: ${skill}`);
        });

        if (contentScore < 70) {
            improvements.push("Improve Experience Description")
            improvements.push("Add quantified results (numbers, impact)")
        }

        if (toneScore < 70) {
            improvements.push("Use more action verbs")
            improvements.push("avoid passive phrases")
        }

        if (structureScore < 70) {
            improvements.push("Improve resume structure (clear sections, headings)")
            improvements.push("use bullet points consistently")
        }

        if (atsScore < 60 || skillsScore < 60) {
            improvements.push("Tailor resume more closely to job description")
        }

        res.json({
            // text: extractedText,
            pdfUrl,
            // companyName,
            // jobTitle,

            // convert objects to arrays
            resumeskills: Object.keys(matchedSkillsCount),
            jobskills: Object.keys(jdmatchedSkillsCount),
            matchedSkills: Object.keys(matchedSkills),
            missingSkills: Object.keys(missingSkills),

            // score: percentage,
            // score: weightedScore,
            atsScore,
            skillsScore,
            contentScore,
            structureScore,
            toneScore,
            overallScore,

            improvements,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }

};
