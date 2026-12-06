// Reuse the React installation shared by BOOK's mobile project for this isolated preview.
const path = require('node:path');
const esbuild = require('esbuild');
esbuild.buildSync({
  entryPoints: [path.join(__dirname,'faces.jsx')],
  outfile: path.join(__dirname,'faces.js'),
  nodePaths: [path.resolve(__dirname,'../../book-mobile/node_modules')],
  bundle: true, minify: true, define: {'process.env.NODE_ENV':'"production"'}
});
