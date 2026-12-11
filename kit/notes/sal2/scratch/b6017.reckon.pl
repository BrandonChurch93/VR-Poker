# B6017 (3): reckoning from the prints held (probe.lay.txt per tick on the lay, touch at age 29; probe.build.txt on a484f8f5, touch at 28).
use strict; my (%L,%R,%E,%lean,%w,%rig,%r2h,%Ln,%Rn,%En,%Lp,%Rp,%Ep);
sub rd { my ($f,$h)=@_; open my $fh,'<',$f or die; while(<$fh>){ next unless /^PB tick (\d+) age (-?\d+) "([^"]*)" (\d) after.*LEFT HOLD move as ([\d.]+) nolean ([\d.]+) nopart ([\d.]+).*?lean (\S+) deg, arm's weight (\S+) \| RIGHT HOLD move as ([\d.]+) nolean ([\d.]+) nopart ([\d.]+) \| ELBOW move as ([\d.]+) nolean ([\d.]+) nopart ([\d.]+); after the rig (\S+); clip to rig (\S+), rig to handOver (\S+), clip to drawn (\S+)/; $h->{$2}={t=>$1,act=>$3,off=>$4,L=>$5,Ln=>$6,Lp=>$7,lean=>$8,w=>$9,R=>$10,Rn=>$11,Rp=>$12,E=>$13,En=>$14,Ep=>$15,rig=>$16,c2r=>$17,r2h=>$18,c2d=>$19}; } }
my (%lay,%bld); rd('lay.pb.txt',\%lay); rd('build.pb.txt',\%bld);
print "(a) a484f8f5, seed 3, each whole step (ages from the action's first tick 101164); mm in one whole-step tick\n";
print "age | LEFT HOLD drawn / lean at 0 / no part | RIGHT HOLD drawn / lean at 0 / no part | ELBOW drawn / lean at 0 / no part / as the rig leaves it | lean deg | arm's weight | elbow: clip to rig, rig to handOver\n";
for my $a (sort {$a<=>$b} keys %bld){ my $b=$bld{$a}; next if $b->{off}>0 || $a<0 || $a>88; chop(my $rg="$b->{rig} "); print join(" | ", sprintf("%3d",$a), "$b->{L} / $b->{Ln} / $b->{Lp}", "$b->{R} / $b->{Rn} / $b->{Rp}", "$b->{E} / $b->{En} / $b->{Ep} / $b->{rig}", $b->{lean}, $b->{w}, "$b->{c2r}, $b->{r2h}"),"\n"; }
my $off=0; for my $a (keys %bld){ my $b=$bld{$a}; next unless $b->{off}>0; $off=$_ > $off ? $_ : $off for ($b->{L},$b->{R},$b->{E}); } print "off-step most of the three, all ticks printed: $off mm\n";
# cumulative paths on the lay by age (per tick), ages 0..29 the reach
sub cum { my ($k)=@_; my @c=(0); for my $a (1..29){ $c[$a]=$c[$a-1]+($lay{$a}{$k}//0); } return \@c; }
sub at { my ($c,$x)=@_; $x=0 if $x<0; $x=29 if $x>29; my $i=int($x); return $c->[29] if $i>=29; return $c->[$i]+($c->[$i+1]-$c->[$i])*($x-$i); }
my %C=(L=>cum('L'),R=>cum('R'),E=>cum('E'));
printf "\nthe lay's ways from age 0 to the touch (29), summed tick by tick: left hold %.1f mm, right hold %.1f mm, right elbow %.1f mm\n", $C{L}[29],$C{R}[29],$C{E}[29];
print "\n(c) the largest whole step reckoned, N whole steps from the reach's first to the touch, the way's form and ease as on the lay (the lay's own tick-by-tick way read at ages 29 i/N); mm\n";
print "N | left hold | right hold | right elbow (a sum of tick moves: an upper reading where the elbow's way bends) | right hold by the ease's own sum on 522.4 mm | right hold moving evenly\n";
sub sm { my $u=shift; $u*$u*(3-2*$u) }
for my $N (7,8,9,11,13){ my %m; for my $k (qw(L R E)){ my $mx=0; for my $i (1..$N){ my $d=at($C{$k},29*$i/$N)-at($C{$k},29*($i-1)/$N); $mx=$d if $d>$mx; } $m{$k}=$mx; } my $e=0; for my $i (1..$N){ my $d=sm($i/$N)-sm(($i-1)/$N); $e=$d if $d>$e; } printf "%2d | %.1f | %.1f | %.1f | %.1f | %.1f\n",$N,$m{L},$m{R},$m{E},522.4*$e,522.4/$N; }
print "check of the reckoning, N 7 against the build as read: left 157.67, right 108.79, elbow 178.68 mm\n";
print "\nthe elbow as the rig leaves it against the clip's, by the arm's weight (the lay, ages 1 to 6): "; print join("; ", map { "age $_ weight $lay{$_}{w}: $lay{$_}{c2r} mm" } 1..6),"\n";
print "the lean by age on the lay (deg): ", join(", ", map { "$_: $lay{$_}{lean}" } 7..16),"\n";
