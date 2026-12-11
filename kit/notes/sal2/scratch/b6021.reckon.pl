# B6021 (3)(a): the reckoning. Reads the whole-step prints (age, L, R, E in mm). For each part (reach ages 0..32, carry 36..60, home 64..84)
# and each of the three, the printed steps are summed into a way; the way is read at N even shares (straight inside a printed step);
# the largest share is the reckoned largest whole step at N. RECKONED, not measured: a jump of the rig does not shrink with N.
use strict; my $BAR=55.0;
sub rd { my $f=shift; my %h; open my $fh,'<',$f or die $f; while(<$fh>){ /^age (-?\d+) L (\S+) R (\S+) E (\S+)/ or next; $h{$1}={L=>$2,R=>$3,E=>$4}; } \%h }
sub most { my ($s,$N)=@_; my $M=@$s; my @c=(0); $c[$_]=$c[$_-1]+$s->[$_-1] for 1..$M; my $at=sub{ my $x=shift; my $i=int($x); $i=$M-1 if $i>=$M; $c[$i]+($c[$i+1]-$c[$i])*($x-$i) }; my $mx=0; for my $j (1..$N){ my $d=$at->($j*$M/$N)-$at->(($j-1)*$M/$N); $mx=$d if $d>$mx } $mx }
my %parts=(reach=>[map {4*$_} 0..8], carry=>[map {36+4*$_} 0..6], home=>[map {64+4*$_} 0..5]);
for my $f (@ARGV){ my $h=rd($f); print "== $f\n";
  for my $p (qw(reach carry home)){ my @ages=@{$parts{$p}}; my $M=@ages;
    for my $k (qw(L R E)){ my @s=map { $h->{$_}{$k} } @ages; my $sum=0; $sum+=$_ for @s; my ($mx,$at)=(0,0); for my $i (0..$#s){ ($mx,$at)=($s[$i],$ages[$i]) if $s[$i]>$mx }
      my $N=$M; $N++ while most(\@s,$N) > $BAR && $N<60; my $lo=$M; 
      printf "%-5s %s: %d steps as built, way %.1f mm, largest %.2f mm at age %d; even over the way %.1f mm a step; least N at or under %.1f mm: %d (reckoned largest %.1f mm; at N-1 %.1f mm)\n", $p, {L=>'left hold ',R=>'right hold',E=>'right elbow'}->{$k}, $M, $sum, $mx, $at, $sum/$M, $BAR, $N, most(\@s,$N), $N>1?most(\@s,$N-1):0; } } }
# the right hold with the rise in, even, by the way's own sum: straight d, arc 40 mm
print "== the right hold moving evenly with the 40 mm rise, by the way's own sum (seed 3: from the hold as drawn at rest (-282.5, 907.4, -506.1) to the plan's place (0, 752, -70); MEASURED places, RECKONED steps)\n";
my @d=(282.5,-155.4,436.1); for my $N (9..13){ my $mx=0; for my $i (1..$N){ my $y=$d[1]/$N+40*(sin(3.14159265*$i/$N)-sin(3.14159265*($i-1)/$N)); my $l=sqrt(($d[0]/$N)**2+$y**2+($d[2]/$N)**2); $mx=$l if $l>$mx } printf "N %d: %.1f mm; ", $N,$mx } print "\n";
