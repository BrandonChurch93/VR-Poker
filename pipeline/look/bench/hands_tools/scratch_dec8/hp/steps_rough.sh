#!/bin/bash
(/tmp/wp/hp/run_step.sh /home/user/workspace/VR-Poker 4373378bf4ddb3a3b5ad30f1d307f68040f8ba63 s1 rough; /tmp/wp/hp/run_step.sh /home/user/workspace/VR-Poker fd293b6d355f9105d471d33586d9541a07f27305 s3 rough) &
(/tmp/wp/hp/run_step.sh /tmp/wp/wt2 e2505fc619173a9282aeeb01e788b2863bcc9802 s2 rough; /tmp/wp/hp/run_step.sh /tmp/wp/wt2 1727ac1dc1986b07bf286d8a7ead17f631e3a631 s4 rough) &
wait
echo done > /tmp/wp/hp/t_steps/rough.done
