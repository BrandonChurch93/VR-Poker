# reads rcol.out; for each step's (3) lines pairs placed/made; reports the columns placed<=1 & made>=2
/^===== step .*\(3\)/ {st=$3; sub(":","",st)}
/^   x [0-9]+ (placed|made)/ {
  who=$3; sub(":","",who); h=$5; n=split($0,f,"|"); 
  match(f[6], /R G B [0-9]+ [0-9]+ [0-9]+/); split(substr(f[6],RSTART+6,RLENGTH-6),c," ");
  match(f[6], /red number [-0-9.]+/); q=substr(f[6],RSTART+11,RLENGTH-11)+0;
  if (who=="placed") {ph=h; pr=c[1]; pq=q} else if (ph<=1 && h>=2) {
    k=st; n_[k]++; if(n_[k]==1||pr<prmin[k])prmin[k]=pr; if(n_[k]==1||pr>prmax[k])prmax[k]=pr; if(n_[k]==1||c[1]<mrmin[k])mrmin[k]=c[1]; if(n_[k]==1||c[1]>mrmax[k])mrmax[k]=c[1];
    if(n_[k]==1||pq<pqmin[k])pqmin[k]=pq; if(n_[k]==1||pq>pqmax[k])pqmax[k]=pq; if(n_[k]==1||q<mqmin[k])mqmin[k]=q; if(n_[k]==1||q>mqmax[k])mqmax[k]=q; if(c[1]<100)dk[k]++ } }
END { m=split("C P20 P10 P00 B25 B00",S," "); for(i=1;i<=m;i++){k=S[i]; printf "      step %s: columns of 1 or less placed and 2 or more made: %d; the px two below the line's row there: placed R %d to %d, red number %.2f to %.2f; made R %d to %d, red number %.2f to %.2f; made px with R under 100: %d of %d\n", k, n_[k], prmin[k], prmax[k], pqmin[k], pqmax[k], mrmin[k], mrmax[k], mqmin[k], mqmax[k], dk[k]+0, n_[k]} }
