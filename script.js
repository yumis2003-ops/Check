document.addEventListener('DOMContentLoaded', () => {
    const regexInput = document.getElementById('regex-pattern');
    const flagsInput = document.getElementById('regex-flags');
    const testStringInput = document.getElementById('test-string');
    const resultOutput = document.getElementById('result-output');
    const matchCountBadge = document.getElementById('match-count');
    const matchTextBadge = document.getElementById('match-text');
    const regexInputGroup = document.getElementById('regex-input-group');
    const errorMessage = document.getElementById('error-message');

    function updateResult() {
        const pattern = regexInput.value;
        const flags = flagsInput.value;
        const text = testStringInput.value;

        // Reset error state
        regexInputGroup.classList.remove('error');
        errorMessage.style.display = 'none';

        if (!pattern) {
            resultOutput.textContent = text || 'No matches yet. Enter a pattern and text to see results.';
            matchCountBadge.textContent = '0';
            matchTextBadge.textContent = 'Matches';
            return;
        }

        if (!text) {
            resultOutput.textContent = 'Enter text to test here...';
            matchCountBadge.textContent = '0';
            matchTextBadge.textContent = 'Matches';
            return;
        }

        try {
            const regex = new RegExp(pattern, flags);
            let matchCount = 0;
            
            const escapeHTML = (str) => {
                return str.replace(/[&<>'"]/g, 
                    tag => ({
                        '&': '&amp;',
                        '<': '&lt;',
                        '>': '&gt;',
                        "'": '&#39;',
                        '"': '&quot;'
                    }[tag])
                );
            };

            let highlightedText = '';
            let lastIndex = 0;
            let match;

            if (regex.global) {
                let matches = [];
                let emptyMatchCount = 0;
                while ((match = regex.exec(text)) !== null) {
                    if (match[0].length === 0) {
                        emptyMatchCount++;
                        regex.lastIndex++;
                        if (emptyMatchCount > text.length + 1) break; // safety breakout
                        if (match.index === regex.lastIndex - 1) {
                            continue; // skip empty overlaps
                        }
                    }
                    matches.push({ start: match.index, end: match.index + match[0].length, value: match[0] });
                }
                
                matchCount = matches.length;

                matches.forEach(m => {
                    highlightedText += escapeHTML(text.substring(lastIndex, m.start));
                    highlightedText += `<mark>${escapeHTML(m.value)}</mark>`;
                    lastIndex = m.end;
                });
                highlightedText += escapeHTML(text.substring(lastIndex));
            } else {
                match = regex.exec(text);
                if (match) {
                    matchCount = 1;
                    highlightedText += escapeHTML(text.substring(0, match.index));
                    highlightedText += `<mark>${escapeHTML(match[0])}</mark>`;
                    highlightedText += escapeHTML(text.substring(match.index + match[0].length));
                } else {
                    highlightedText = escapeHTML(text);
                }
            }

            resultOutput.innerHTML = highlightedText;
            matchCountBadge.textContent = matchCount.toString();
            matchTextBadge.textContent = matchCount === 1 ? 'Match' : 'Matches';

        } catch (e) {
            regexInputGroup.classList.add('error');
            errorMessage.textContent = e.message;
            errorMessage.style.display = 'block';
            resultOutput.textContent = text; // Just show raw text
            matchCountBadge.textContent = 'Error';
            matchTextBadge.textContent = '';
        }
    }

    regexInput.addEventListener('input', updateResult);
    flagsInput.addEventListener('input', updateResult);
    testStringInput.addEventListener('input', updateResult);
    
    // Initial run
    updateResult();
});
