#!/bin/sh
# 소스(js/*.js)를 고친 뒤 실행: js/app.bundle.js 를 다시 만듭니다.
npx esbuild js/app.js --bundle --format=iife --target=es2020 --charset=utf8 --legal-comments=none --outfile=js/app.bundle.js
