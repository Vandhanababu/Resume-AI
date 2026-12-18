
pdfjsLib.GlobalWorkerOptions.workerSrc =
"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const resumeFile = document.getElementById("resumeFile");
const fileName = document.getElementById("fileName");
const analyzeBtn = document.getElementById("analyzeBtn");
const message = document.getElementById("message");
const results = document.getElementById("results");

let resumeText = "";

// Display selected file
resumeFile.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
        message.textContent = "Please upload a PDF file.";
        this.value = "";
        fileName.textContent = "No file selected";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        message.textContent = "File size should be below 5 MB.";
        this.value = "";
        fileName.textContent = "No file selected";
        return;
    }

    fileName.textContent = "Selected: " + file.name;
    message.textContent = "PDF selected successfully!";
    results.classList.add("hidden");
});

// Extract PDF text
async function extractPDF(file) {
    const buffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
    }).promise;

    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        const pageText = content.items
            .map(item => item.str)
            .join(" ");

        fullText += pageText + " ";
    }

    return fullText;
}

// Known technical and professional skills
const skillDatabase = [
    "HTML", "CSS", "JavaScript", "Python",
    "Java", "C++", "C", "React", "Node.js",
    "SQL", "MySQL", "MongoDB", "Firebase",
    "Machine Learning", "Artificial Intelligence",
    "Data Analytics", "Data Science",
    "Power BI", "Excel", "Tableau",
    "Git", "GitHub", "AWS", "Azure",
    "Communication", "Leadership",
    "Problem Solving", "Teamwork",
    "Networking", "Cyber Security",
    "UI/UX", "Figma", "Bootstrap",
    "Django", "Flask", "REST API",
    "Deep Learning", "Statistics"
];

// Check if a skill exists in text
function findSkills(text) {
    const lowerText = text.toLowerCase();

    return skillDatabase.filter(skill => {
        const pattern = new RegExp(
            "(^|[^a-z0-9])" +
            skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
                .replace(/\s+/g, "\\s+") +
            "($|[^a-z0-9])",
            "i"
        );

        return pattern.test(lowerText);
    });
}

// Display list of results
function displayList(elementId, items, className) {
    const element = document.getElementById(elementId);

    if (items.length === 0) {
        element.innerHTML = "<p>No items found.</p>";
        return;
    }

    element.innerHTML = items.map(item =>
        `<p class="${className}">✓ ${item}</p>`
    ).join("");
}

// Main analysis function
analyzeBtn.addEventListener("click", async function () {

    const file = resumeFile.files[0];
    const jobDescription =
        document.getElementById("jobDescription").value.trim();

    if (!file) {
        message.textContent = "Please upload your resume first.";
        return;
    }

    if (!jobDescription) {
        message.textContent = "Please enter a job description.";
        return;
    }

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";
    message.textContent = "Reading and analyzing your resume...";

    results.classList.add("hidden");

    try {
        resumeText = await extractPDF(file);

        if (resumeText.trim().length < 30) {
            throw new Error(
                "No readable text found. Please use a text-based PDF."
            );
        }

        const resumeLower = resumeText.toLowerCase();
        const jobLower = jobDescription.toLowerCase();

        // Find resume and job skills
        const resumeSkills = findSkills(resumeText);
        const jobSkills = findSkills(jobDescription);

        const matched = jobSkills.filter(skill =>
            resumeSkills.includes(skill)
        );

        const missing = jobSkills.filter(skill =>
            !resumeSkills.includes(skill)
        );

        // Calculate keyword match score
        let skillScore = jobSkills.length > 0
            ? (matched.length / jobSkills.length) * 60
            : 30;

        // Resume section checks
        const sections = [
            { name: "Education", words: ["education", "degree", "university"] },
            { name: "Experience", words: ["experience", "internship", "employment"] },
            { name: "Projects", words: ["projects", "project"] },
            { name: "Skills", words: ["skills", "technical skills"] },
            { name: "Contact Details", words: ["email", "phone", "contact"] }
        ];

        const foundSections = sections.filter(section =>
            section.words.some(word => resumeLower.includes(word))
        );

        const sectionScore = (foundSections.length / sections.length) * 30;

        // Resume length score
        const wordCount = resumeText.trim().split(/\s+/).length;

        const lengthScore =
            wordCount >= 150 && wordCount <= 1000 ? 10 :
            wordCount >= 80 ? 7 : 3;

        const finalScore = Math.round(
            Math.min(100, skillScore + sectionScore + lengthScore)
        );

        // Generate strengths
        const strengths = [];

        if (resumeSkills.length > 0) {
            strengths.push("Relevant skills identified");
        }

        if (resumeLower.includes("project")) {
            strengths.push("Project experience included");
        }

        if (resumeLower.includes("education")) {
            strengths.push("Education details included");
        }

        if (resumeLower.includes("experience") ||
            resumeLower.includes("internship")) {
            strengths.push("Experience details included");
        }

        if (foundSections.length >= 4) {
            strengths.push("Good resume section coverage");
        }

        if (strengths.length === 0) {
            strengths.push("Resume text successfully extracted");
        }

        // Generate suggestions
        const suggestions = [];

        if (missing.length > 0) {
            suggestions.push(
                "Consider adding relevant missing skills: " +
                missing.join(", ")
            );
        }

        if (!resumeLower.includes("project")) {
            suggestions.push("Add relevant academic or personal projects.");
        }

        if (!resumeLower.includes("experience") &&
            !resumeLower.includes("internship")) {
            suggestions.push("Include internship or practical experience if available.");
        }

        if (!resumeLower.includes("education")) {
            suggestions.push("Add a clear education section.");
        }

        if (wordCount < 150) {
            suggestions.push("Your resume content looks short. Add relevant details.");
        }

        if (suggestions.length === 0) {
            suggestions.push("Keep your resume updated with relevant achievements.");
        }

        // Display results
        document.getElementById("score").textContent =
            finalScore + "%";

        document.getElementById("scoreMessage").textContent =
            finalScore >= 75 ? "Good keyword alignment!" :
            finalScore >= 45 ? "Your resume needs some improvement." :
            "Consider improving your resume for this job.";

        displayList("matchedSkills", matched, "good");
        displayList("missingSkills", missing, "bad");
        displayList("strengths", strengths, "good");
        displayList("suggestions", suggestions, "bad");

        results.classList.remove("hidden");
        message.textContent = "Analysis completed successfully!";

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        message.textContent = error.message ||
            "Something went wrong. Please try again.";

    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze Resume →";
    }
});
