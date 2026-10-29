const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');
const htmlObfuscator = require('html-obfuscator');

// Helper to copy directory recursively
function copyDirSync(src, dest) {
    if (!fs.existsSync(src)) return;
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    const entries = fs.readdirSync(src, { withFileTypes: true });
    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDirSync(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

async function build() {
    const inputFile = 'index.html';
    const outputDir = 'public';
    const outputFile = path.join(outputDir, 'index.html');

    console.log('Starting production build...');

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // 1. Copy image assets to public
    const imagesSrc = path.join('assets', 'images');
    const imagesDest = path.join(outputDir, 'assets', 'images');
    if (fs.existsSync(imagesSrc)) {
        console.log(`Copying assets from ${imagesSrc} to ${imagesDest}...`);
        copyDirSync(imagesSrc, imagesDest);
    }

    let html = fs.readFileSync(inputFile, 'utf8');

    // 2. Inline local CSS into <style> tag
    const cssPath = path.join('assets', 'css', 'style.css');
    if (fs.existsSync(cssPath)) {
        console.log('Inlining local CSS stylesheet...');
        const cssContent = fs.readFileSync(cssPath, 'utf8');
        const linkRegex = /<link\s+rel=["']stylesheet["']\s+href=["']assets\/css\/style\.css["']\s*\/?>/i;
        if (linkRegex.test(html)) {
            html = html.replace(linkRegex, `<style>\n${cssContent}\n</style>`);
        }
    }

    // 3. Bundle local script tags into a single inline <script> block for obfuscation
    console.log('Bundling local JS scripts...');
    const localScripts = [
        path.join('assets', 'js', 'mock-data.js'),
        path.join('assets', 'js', 'utils.js'),
        path.join('assets', 'js', 'app.js')
    ];

    let combinedJs = '';
    for (const scriptPath of localScripts) {
        if (fs.existsSync(scriptPath)) {
            combinedJs += `\n/* --- ${path.basename(scriptPath)} --- */\n` + fs.readFileSync(scriptPath, 'utf8') + '\n';
        }
    }

    // Replace the local script tags with the single inline script
    const localScriptsRegex = /<script\s+src=["']assets\/js\/(?:mock-data|utils|app)\.js["']><\/script>\s*/gi;
    html = html.replace(localScriptsRegex, '');

    // Insert combined script before </body>
    html = html.replace('</body>', `<script>\n${combinedJs}\n</script>\n</body>`);

    // 4. Convert emojis to HTML entities
    console.log('Converting emojis to HTML entities...');
    html = html.replace(/[^\u0000-\uFFFF]/gu, (match) => {
        return `&#${match.codePointAt(0)};`;
    });

    // 5. Obfuscate JavaScript
    console.log('Obfuscating JavaScript...');
    const scriptRegex = /<script>([\s\S]*?)<\/script>/gi;
    html = html.replace(scriptRegex, (match, jsCode) => {
        if (!jsCode.trim()) return match;

        // Skip script tags that have src attribute
        if (match.toLowerCase().includes(' src=')) return match;

        const obfuscationResult = JavaScriptObfuscator.obfuscate(jsCode, {
            compact: true,
            controlFlowFlattening: true,
            controlFlowFlatteningThreshold: 0.75,
            deadCodeInjection: true,
            deadCodeInjectionThreshold: 0.4,
            stringArray: true,
            stringArrayEncoding: ['base64'],
            stringArrayThreshold: 0.75,
        });

        return `<script>${obfuscationResult.getObfuscatedCode()}</script>`;
    });

    // 6. Obfuscate HTML
    console.log('Obfuscating HTML...');
    let finalHtml;
    try {
        if (typeof htmlObfuscator === 'function') {
            finalHtml = htmlObfuscator(html);
        } else if (htmlObfuscator && typeof htmlObfuscator.obfuscate === 'function') {
            finalHtml = htmlObfuscator.obfuscate(html);
        } else {
            throw new Error('html-obfuscator module does not export a function or an obfuscate method');
        }
    } catch (e) {
        console.warn('HTML obfuscation failed, using original HTML with obfuscated JS. Error:', e.message);
        finalHtml = html;
    }

    fs.writeFileSync(outputFile, finalHtml);
    console.log('Build complete! Output saved to public/index.html');
}

build().catch(err => {
    console.error('Build failed:', err);
    process.exit(1);
});
