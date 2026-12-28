// كلام الإجابات اتكتب من جديد يوم 2026-12-28. اللي جاوب قبلها إجابته محفوظة بالكلام القديم.
// هنا بصمة كل إجابة قديمة ومكانها في السؤال (0 الصح، و1 و2 الغلط)، وapp.js بيحولها للكلام الجديد.
const OLD_ANSWERS = [
  'fpqdpq 1ofgca8 s9oz8q yvk4ak 1yve4fq 15bwqgd 1ym4lq8 1t1js7c 154w2qu 2ce9t8 1o0zndp 1jfcr4v k6a5dq 1bxn9yo 14tqp9u wo425t v6xbvv 14a8oxt hxvgz3 1hxjmc4 q9fx2k 1rfuf56 1sjc1fm gl70dy 11xgi3d 1layegu 15cn2e7 1u3kx0 1517cux msh1f0 fkhm1w olclc3 1h8h862 u3eylf mgpv0h 1ugopf1 1us9adc 14tc3w6 1drnd0b 1dpystq 1wdqkrr hyanli 1clegoo 1kshs2r 1fwre2w 1s5lc4k itfffd 1xrji01 1ci0g2p qe2hti 1wzncd ib3apu t0i7iy 1dlkrqc wlniru 7xm17w 1mmu4mq yc8a0f 1o72izw 1tqxdt5 lq9nhg ukcpib 70g6ly 1q4vi3d 1xp513t 1r2f0t0 1kfyh9b 1klr9qo 1bcul3i ny0kch nwugd2 3vu7uy 1sbxqyj q4o92z 1l8b7ya 1uex4qf t3hm5u 1ubhcmi 1hi1xta xixncq ijwgop f75vl b30erp 11gm54d 56s5jo 6zgpt1 fryx8j 77duby 1h0s8ql 1l8c4mk 14owncm 1u66ja5 wbrw85 1yubd6j csld7n 1bxsgoc d8sw3e 8j52mm dru1ek 1coz005 1tm1ayz 18yz06y 12bb7oh blcux1 1p0uaa4 1k7snhz',
  '1kt2j6i gkl7sy fh5fr7 1pikkzr 189eazm 1k48nb3 1lx7gtk nk4r3d 5ml1nt 1b6j62p kf75jc 1am3pdt lyvusw 12eus3c 18xfjyt 1y2kf8s 7u1cb9 iyilbq 17uwns1 vbwpnz mrs5cs ihewdy ease1x qzhtvp 1e0olmd 1mqx5by 14dcgym 1ye1hxw 1j6o4f1 1vnkmx0 14ktfni 1xial83 1iyfmgy 109fncg lnvhbj aamhto t5sr47 1wdcmra 16vvrap 1ociecv 1cnzrae 1ovj3o7 1xxmio6 1crtr47 1ipj7uy 1ql36x4 bm49l6 rff4ur 5kmunx 118bviu 1rk8a5r 14sc3c4 sb2bty 14kig1t lyp64n 4spur1 k63thx',
  'ou1anl 5iexw4 1t97c22 v3fw8d 1ppuvws 755d0a ubm5f5 b6tqui 16tt6nm nw9v01 15ubtsb 15a4z9u 5rkfsv 1k7nnxe 1h3tl6y xw28fh 1t3ycwp 775nxl r8s1i0 8xn232 1sbaod4 6d0sud 1yal9bp vnqt96 y1x3bc bl106x 1r653e1 1fehg7x 124k1xd cqdomq 2jufvl 1yjc9bi 2infi1 1dg6i2p 1whsflx mjtkb6 1lsn7ec gbnj0z 15i2gv4 z39jv1 1eide1k cnfoj0 5hj77e 1ech2i dz53iy vr7xs7 15hujez'
].map(x => new Set(x.split(' ')));
const answerKey = t => { let x = 5381; for (const c of t) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
const renamed = (q, a) => {
  const all = [q.right, ...q.wrong]; if (!a || all.includes(a)) return a;
  const i = OLD_ANSWERS.findIndex(x => x.has(answerKey(a))); return i < 0 ? a : all[i];
};
