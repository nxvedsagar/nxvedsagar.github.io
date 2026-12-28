# Nivedsagar Kanakkaparambil: portfolio

Live site: https://nxvedsagar.github.io

The built site is in the root folder. The code is in `source/` (React, TypeScript, Three.js, Vite).

## Change something

- Name, links, timeline and documents: `source/src/data/profile.ts`
- Projects and research studies: `source/src/data/projects.ts`
- Topic and tool maps: `source/src/data/graph.ts`
- CV: replace `source/public/Nivedsagar_CV.pdf`

Links left empty in `profile.ts` (LinkedIn, Google Scholar, ORCID) stay hidden until you fill them in.

```bash
cd source
npm install
npm run dev            # preview while editing
npm run publish:pages  # build and copy into the root folder
cd ..
git add -A && git commit -m "Update portfolio" && git push
```
