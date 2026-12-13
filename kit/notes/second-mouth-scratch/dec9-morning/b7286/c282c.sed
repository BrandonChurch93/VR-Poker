2s|.*|# c282_chain.sh <label> <film glb> lay -- B7286 (5). It is my chain c165_chain.sh (584c93763383) with 4 lines changed by c282c.sed: this line; line 10 (it removes nothing: the label is checked unused before); line 21 (the wall is 300 s, the lead's bound of B7286 (5), where the chain had 800); line 24 (the film's rows of the hold: -t "film, the hold", as on c213's draws).|
10s|rm -f \$D/\$N\.done .*\$D/\$N\.shmhigh; ||
21s|800|300|g
24s|-t "rough, the hold"|-t "film, the hold"|
