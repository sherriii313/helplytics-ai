/**
 * Helplytics AI - Heuristic NLP Text Processing Engine
 */
const AIEngine = {
    // Multi-tier keyword dictionaries
    dictionary: {
        frontend: ['html', 'css', 'tailwind', 'flexbox', 'grid', 'sass', 'responsive', 'ui', 'ux', 'dom'],
        javascript: ['javascript', 'js', 'es6', 'async', 'await', 'promise', 'fetch', 'api', 'vanilla'],
        debugging: ['error', 'bug', 'crash', 'broken', 'not working', 'fail', 'null', 'undefined', 'exception', 'reject']
    },

    /**
     * Auto Tag Suggestion Engine
     */
    suggestTags(title, description) {
        const combinedText = `${title.toLowerCase()} ${description.toLowerCase()}`;
        const tags = new Set();

        if (this.dictionary.frontend.some(kw => combinedText.includes(kw))) tags.add('Frontend');
        if (this.dictionary.javascript.some(kw => combinedText.includes(kw))) tags.add('JavaScript');
        if (this.dictionary.debugging.some(kw => combinedText.includes(kw))) tags.add('Debugging');
        
        // Edge cases fallback
        if (tags.size === 0) tags.add('General');
        
        return Array.from(tags);
    },

    /**
     * Auto Category Detection
     */
    detectCategory(description) {
        const text = description.toLowerCase();
        let frontCount = this.dictionary.frontend.filter(kw => text.includes(kw)).length;
        let jsCount = this.dictionary.javascript.filter(kw => text.includes(kw)).length;
        let bugCount = this.dictionary.debugging.filter(kw => text.includes(kw)).length;

        if (bugCount > frontCount && bugCount > jsCount) return "Technical Troubleshooting";
        if (jsCount >= frontCount) return "Software Engineering";
        return "UI/UX Development";
    },

    /**
     * Natural Text Document Summarizer
     */
    generateSummary(description) {
        if (!description) return "";
        const words = description.split(/\s+/);
        if (words.length <= 12) return description;
        return words.slice(0, 12).join(" ") + "...";
    }
};