document.addEventListener('DOMContentLoaded', () => {
    const checkBtn = document.getElementById('check-btn');
    const scenarioInput = document.getElementById('scenario-input');
    const attemptInput = document.getElementById('attempt-input');
    const attemptPreview = document.getElementById('attempt-preview');
    
    const emptyState = document.getElementById('empty-state');
    const loader = document.getElementById('loader');
    const reportContent = document.getElementById('report-content');
    const loadingText = document.getElementById('loading-text');
    
    // Results elements
    const verdictBadge = document.getElementById('verdict-badge');
    const verdictIcon = document.getElementById('verdict-icon');
    const verdictText = document.getElementById('verdict-text');
    const scoreText = document.getElementById('score-text');
    
    const errorsContainer = document.getElementById('errors-container');
    const errorsList = document.getElementById('errors-list');
    const reasoningText = document.getElementById('reasoning-text');
    const solutionText = document.getElementById('solution-text');

    // Auto-resize textareas
    [scenarioInput, attemptInput].forEach(textarea => {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    });

    // Live Math Preview for Attempt Input
    attemptInput.addEventListener('input', function() {
        const text = this.value.trim();
        if (text) {
            attemptPreview.classList.remove('hidden');
            // Convert newlines to breaks for proper display
            attemptPreview.innerHTML = text.replace(/\n/g, '<br>');
            
            try {
                renderMathInElement(attemptPreview, {
                    delimiters: [
                        {left: '$$', right: '$$', display: true},
                        {left: '\\[', right: '\\]', display: true},
                        {left: '$', right: '$', display: false},
                        {left: '\\(', right: '\\)', display: false}
                    ],
                    throwOnError: false
                });
            } catch (e) {
                console.error("Live preview KaTeX rendering failed", e);
            }
        } else {
            attemptPreview.classList.add('hidden');
            attemptPreview.innerHTML = '';
        }
    });

    // Keyboard shortcut (Ctrl+Enter) to submit
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            checkBtn.click();
        }
    });

    const loadingPhrases = [
        "Analyzing your equations...",
        "Checking mass balances...",
        "Evaluating degree of freedom...",
        "Parsing component fractions...",
        "Verifying AI calculations..."
    ];

    let loadingInterval;

    checkBtn.addEventListener('click', async () => {
        const scenario = scenarioInput.value.trim();
        const attempt = attemptInput.value.trim();

        if (!scenario || !attempt) {
            alert('Please provide both the scenario and your attempt.');
            return;
        }

        // UI State: Loading
        emptyState.classList.add('hidden');
        reportContent.classList.add('hidden');
        loader.classList.remove('hidden');
        checkBtn.disabled = true;
        checkBtn.innerHTML = '<i class="ph ph-spinner-gap ph-spin"></i> Analyzing...';

        let phraseIndex = 0;
        loadingInterval = setInterval(() => {
            phraseIndex = (phraseIndex + 1) % loadingPhrases.length;
            loadingText.textContent = loadingPhrases[phraseIndex];
        }, 2000);

        try {
            const response = await fetch('/api/check', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ scenario, attempt })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || `Server error: ${response.status}`);
            }

            const data = await response.json();
            renderResults(data);

        } catch (error) {
            console.error(error);
            alert(`Analysis failed: ${error.message}`);
            
            // Reset UI on error
            loader.classList.add('hidden');
            emptyState.classList.remove('hidden');
        } finally {
            clearInterval(loadingInterval);
            checkBtn.disabled = false;
            checkBtn.innerHTML = '<span>Check My Answer</span><i class="ph ph-arrow-right"></i>';
        }
    });

    function renderResults(data) {
        // Reset classes
        verdictBadge.className = 'verdict-header';
        
        // 1. Verdict & Score
        if (data.verdict.toUpperCase() === 'CORRECT') {
            verdictBadge.classList.add('status-correct');
            verdictIcon.className = 'ph ph-check-circle';
            verdictText.textContent = 'CORRECT';
        } else if (data.verdict.toUpperCase() === 'PARTIAL') {
            verdictBadge.classList.add('status-partial');
            verdictIcon.className = 'ph ph-warning-circle';
            verdictText.textContent = 'PARTIAL CREDIT';
        } else {
            verdictBadge.classList.add('status-incorrect');
            verdictIcon.className = 'ph ph-x-circle';
            verdictText.textContent = 'INCORRECT';
        }

        scoreText.textContent = `${data.score}/100`;

        // 2. Errors
        if (data.errors && data.errors.length > 0 && data.errors[0].toLowerCase() !== 'none') {
            errorsContainer.classList.remove('hidden');
            errorsList.innerHTML = data.errors.map(err => `<li>${err}</li>`).join('');
        } else {
            errorsContainer.classList.add('hidden');
        }

        // 3. Reasoning
        reasoningText.textContent = data.reasoning;

        // 4. Correct Solution (Render Markdown/Math)
        // Convert markdown bold to strong, line breaks to br
        let formattedSolution = data.correct_solution
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
            
        solutionText.innerHTML = `
            <div class="solution-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; padding-bottom:0.5rem; border-bottom:1px solid rgba(255,255,255,0.1);">
                <span style="font-weight:600; color:var(--text-muted);">Step-by-step Derivation</span>
                <button id="copy-solution-btn" class="icon-btn" title="Copy to clipboard" style="padding:0.5rem; border-radius:6px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); color:var(--text-main); cursor:pointer; width:auto;">
                    <i class="ph ph-copy" style="font-size:1.2rem;"></i>
                </button>
            </div>
            <div id="solution-content">${formattedSolution}</div>
        `;

        // Copy button listener
        document.getElementById('copy-solution-btn').addEventListener('click', async function() {
            try {
                await navigator.clipboard.writeText(data.correct_solution);
                const icon = this.querySelector('i');
                icon.className = 'ph ph-check';
                icon.style.color = 'var(--success)';
                setTimeout(() => {
                    icon.className = 'ph ph-copy';
                    icon.style.color = '';
                }, 2000);
            } catch (err) {
                console.error('Failed to copy text: ', err);
            }
        });

        // Reveal content with animation
        loader.classList.add('hidden');
        reportContent.classList.remove('hidden');
        reportContent.classList.add('fade-in');

        // Render KaTeX Math
        try {
            renderMathInElement(reportContent, {
                delimiters: [
                    {left: '$$', right: '$$', display: true},
                    {left: '\\[', right: '\\]', display: true},
                    {left: '$', right: '$', display: false},
                    {left: '\\(', right: '\\)', display: false}
                ],
                throwOnError: false
            });
        } catch (e) {
            console.error("KaTeX rendering failed", e);
        }
    }
});
