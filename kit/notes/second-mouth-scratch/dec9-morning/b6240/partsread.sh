#!/bin/bash
# partsread.sh: a read at rest of the test's copy. It prints lines; it writes nothing but its own print.
# use: bash partsread.sh /tmp/l41/mouthpage.ts
F="$1"
[ -r "$F" ] || { echo "no file $F"; exit 2; }
echo "FILE $F, $(wc -l < "$F") lines, sha256 $(sha256sum "$F" | cut -c1-16)"
echo "PART 1, the lines that name the teeth nodes or their colours:"
grep -n -E 'teeth_lower|teeth_upper|teeth' "$F" | cut -c1-230 | head -60
echo "PART 2, the lines that could mix a colour into a px:"
grep -n -i -E 'transparent|opacity|alphaTest|blending|antialias|samples|toneMapp|colorSpace|ColorManagement|depthWrite|depthTest|renderOrder|side:|MeshBasicMaterial|ShaderMaterial|setClearColor|clearColor|WebGLRenderTarget|readRenderTargetPixels|readPixels|drawImage|imageSmoothing|setPixelRatio|setSize' "$F" | cut -c1-230 | head -80
echo "PART 3, the lines that read a code of the parts' picture:"
grep -n -E 'code *(===|==|!==|!=) *[0-7]|codeAt|codes\[|=== *3\b|=== *7\b|> *127|>127|cyan|CYAN|lowerTeeth|teethLower|isLower' "$F" | cut -c1-230 | head -80
