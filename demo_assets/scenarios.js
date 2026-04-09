const output = document.getElementById('output');
const terminal = document.getElementById('terminal');

const scenarios = {
    'versions': [
        { text: '🛡️  Sentinel: Starting pre-flight sequence...', type: 'cyan' },
        { text: 'Loading package.json...', type: 'dim' },
        { text: '\n❌ Version requirements not met:', type: 'red' },
        { text: '  - node: required >=20.0.0, found 18.16.0', type: 'red' },
        { text: '\n💥 Fatal Error: Version requirements not met', type: 'red' }
    ],
    'warden': [
        { text: '🛡️  Sentinel: Starting pre-flight sequence...', type: 'cyan' },
        { text: '\n⚠️  Missing environment variables: API_KEY, DB_PASSWORD', type: 'yellow' },
        { text: 'Enter value for API_KEY:', type: 'main', input: 'sk-proj-sentinel-v1...' },
        { text: 'Enter value for DB_PASSWORD:', type: 'main', input: '********' },
        { text: '\n✨ Pre-flight successful! (took 1.42s)', type: 'green' },
        { text: 'Starting dev server...', type: 'dim' }
    ],
    'clean-slate': [
        { text: '🛡️  Sentinel: Starting pre-flight sequence...', type: 'cyan' },
        { text: '\n🚫 Port 3000 is occupied by node (PID: 4521)', type: 'red' },
        { text: 'Would you like to kill process node and continue? (y/N)', type: 'main', input: 'y' },
        { text: 'Killing process 4521...', type: 'dim' },
        { text: '\n✨ Pre-flight successful! (took 0.85s)', type: 'green' },
        { text: 'Serving app at http://localhost:3000', type: 'dim' }
    ],
    'ci-mode': [
        { text: '🛡️  Sentinel: Starting pre-flight sequence...', type: 'cyan' },
        { text: 'Detected non-interactive/CI environment. Pre-flight will fail-hard.', type: 'dim' },
        { text: '\n❌ CI Mode: Missing environment variables: API_KEY', type: 'red' },
        { text: '\n💥 Fatal Error: CI Mode execution halted.', type: 'red' }
    ],
    'security': [
        { text: '🛡️  Sentinel: Starting pre-flight sequence...', type: 'cyan' },
        { text: '\n🛡️  Security Risk: Potential hardcoded secrets found in .env', type: 'red' },
        { text: '  - [AWS Key] in AWS_SECRET_ACCESS_KEY', type: 'yellow' },
        { text: '\n🛡️  Critical Security Alert: Found 2 critical vulnerabilities.', type: 'red' },
        { text: '\n✨ Pre-flight successful! (took 1.10s)', type: 'green' }
    ]
};

async function runScenario(id) {
    output.innerHTML = '';
    const lines = scenarios[id];
    
    // Add active class to button
    document.querySelectorAll('.scenario-btn').forEach(btn => btn.classList.remove('active'));
    // Find button that contains the index or id - simplified
    
    for (const line of lines) {
        await addLine(line);
        if (line.input) {
            await simulateTyping(line.input);
        }
        await new Promise(r => setTimeout(r, 400));
    }
}

function addLine({ text, type }) {
    return new Promise(resolve => {
        const div = document.createElement('div');
        div.className = `log-line ${type || ''}`;
        div.innerText = text;
        output.appendChild(div);
        terminal.scrollTop = terminal.scrollHeight;
        setTimeout(resolve, 100);
    });
}

function simulateTyping(text) {
    return new Promise(resolve => {
        const span = document.createElement('span');
        span.className = 'cyan';
        output.lastChild.appendChild(span);
        
        let i = 0;
        const interval = setInterval(() => {
            span.innerText += text[i];
            i++;
            if (i >= text.length) {
                clearInterval(interval);
                resolve();
            }
        }, 50);
    });
}
