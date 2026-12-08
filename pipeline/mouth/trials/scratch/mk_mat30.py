s=open('/tmp/mi/trace30.mjs').read()
head=s.split("  for (const view of VIEWS) {")[0]
head=head.replace("// trace.mjs:", "// mat30.mjs (from trace.mjs): reads the material of the served head's draw as the game runs it and draws the still again with every alpha step of that material off.\n// trace.mjs:")
body=open('/tmp/mi/mat30.body.txt').read()
open('/tmp/mi/mat30.mjs','w').write(head+body)
