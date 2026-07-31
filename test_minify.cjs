const terser = require('terser');
const fs = require('fs');
const path = require('path');

async function testMinify() {
    // Read Offer.tsx to simulate getting the generated scriptData
    const content = fs.readFileSync('e:/URLPT/urlpt-console/src/components/Campaigndesign/Templates/OnsiteAction/LightBoxPopup/Offer.tsx', 'utf8');
    
    // We can just grab the template literal body of `scriptData = `...``
    const match = content.match(/const scriptData = \`([\s\S]*?)\`;/);
    if (!match) {
        console.log("No scriptData found");
        return;
    }
    
    let rawScript = match[1];
    
    // We need to evaluate the template literal with mock variables
    // Replace ${baseURL}
    rawScript = rawScript.replace(/\$\{baseURL\}/g, "https://urlpt-api.onrender.com");
    rawScript = rawScript.replace(/\$\{currentTemplate\._id\}/g, "mock_id");
    
    // For ${JSON.stringify(...)} we need to simulate the execution
    rawScript = rawScript.replace(/\$\{JSON\.stringify\([^\|]*\|\|\s*\"\"\)\}/g, '"Mock Value"');
    
    // Remove other interpolations for the test
    rawScript = rawScript.replace(/\$\{content\.[^}]+\}/g, 'mock');
    rawScript = rawScript.replace(/\$\{styles\.[^}]+\}/g, 'mock');
    
    const fullContent = `
        async function checkDisplayCountLimit() {
            return true;
        }
        checkDisplayCountLimit().then(canShow => {
            if (canShow) {
                ${rawScript}
            }
        });
    `;
    
    const minified = await terser.minify(fullContent, {
        ecma: 2020,
        compress: {
            drop_console: false,
            drop_debugger: true,
            dead_code: false,
            unused: false
        },
        mangle: false,
        format: {
            comments: false,
            beautify: false
        }
    });
    
    if (minified.error) {
        console.error("Minification Error:", minified.error);
    } else {
        console.log("Minification Success. Length:", minified.code.length);
    }
}

testMinify();
