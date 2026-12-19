import {Page, test} from '@playwright/test';
import * as fs from "node:fs";
import {join} from "node:path";

const options = ['S', 'B', 'N'];
const startIndex = 2428

const takeData = async (suffix: string, imageHost: string, page: Page, onlyScreenshot: boolean = false): Promise<void> => {
    await page.screenshot({path: `screenshot-${suffix}.png`, fullPage: true});
    if (!onlyScreenshot) {
        let html = await page.content();
        html = html.replace(/src="/g, `src="${imageHost}/`);
        fs.writeFileSync(join(__dirname, `${suffix}.html`), html, {
            flag: 'w',
        });
    }
}

const positions = 8; // total = 3^9 = 19683

// Convert an index (0..6560) into its combination
function indexToKombi(index: number): string[] {
    const kombi: string[] = [];
    for (let i = 0; i < positions; i++) {
        kombi.push(options[index % 3]);
        index = Math.floor(index / 3);
    }
    return kombi; // reversed order of digits, but that doesn't matter
}

// Resume from any starting index
const total = Math.pow(3, positions);
for (let i = startIndex; i < total; i++) {
    const kombi = indexToKombi(i);
// const kombi = ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'];
    const kombiName = kombi.join("");
    test(kombiName, async ({page}) => {

        await page.goto('http://diegrenzenlosen.de/advent2026/Tuer_18zpq2uzl/');
        await page.locator('button.d2').click();
        await page.getByText("Rohling nehmen").click();
        console.log(`Test ${i}(${kombiName})`);

        for (let i = 0; i < positions; i++) {
            switch (kombi[i]) {
                case 'S':
                    await page.getByRole('button', {name: 'Kleiner Zacken', exact: true}).click();
                    break;
                case 'N':
                    await page.getByRole('button', {name: 'Zange'}).click();
                    break;
                case 'B':
                    await page.getByRole('button', {name: 'Großer Zacken', exact: true}).click();
                    break;
            }
            await page.locator(`g#slots g[data-position="${i + 1}"]`).click();

        }
        await page.waitForTimeout(1000);
      //  await page.screenshot({path: `screenshot-${kombiName}.png`, fullPage: true});
        await page.getByText("Schlüssel ausprobieren").click();
        await page.getByText("Schlüssel einsetzen").click();
        await page.waitForTimeout(1000);
        const input = page.getByText('lässt sich aber nicht drehen');
        if (await input.count() <= 0) {
            console.log(`SOLUTION ${i}(${kombiName})`);
            await page.screenshot({path: `solution-${kombiName}.png`, fullPage: true});
        }
       // await page.screenshot({path: `screenshot-${kombiName}2.png`, fullPage: true});
    });
}
