/* ================================================================
   HONG ZHE — projects.js
   Detail text for the project dialog, keyed by card id (data-id).
   Title, question, number, category and status are read from the
   card itself, so each lives in one place (index.html).
   Cards without an entry here fall back to a default by status.

   Policy: published work gets numbers; manuscripts get the finding
   in words; ideas get the question.
   ================================================================ */

window.PROJECTS = {

  pB: {
    media: {
      type: 'img',
      src: 'assets/fig_sigmoid_main.png',
      alt: 'Detection rate vs. drift intensity showing a sharp sigmoid threshold across four MuJoCo environments',
      caption: 'Detection rate vs. drift intensity across four MuJoCo environments.'
    },
    body:
      '<p>A PPO agent with a learned world model watches its own prediction error while its observations are slowly corrupted. Below a critical drift rate it never notices: it adapts to the corrupted world and stays asleep. Above it, detection is abrupt. Sinusoidal drift is invisible to every detector family tested, a limit of self-monitoring by prediction error.</p>' +
      '<p>128,000+ episodes across MuJoCo environments, several detector families and 16 drift intensities; the threshold reappears with a vision-based (CNN-GRU RSSM) world model.</p>' +
      '<p class="pd-note">An agent watching the world drift led to an agent watching its own dream drift: <a href="#p26">#26</a>.</p>',
    links: [
      { label: 'Read on arXiv', href: 'https://arxiv.org/abs/2603.08455' },
      { label: 'Vision RSSM code', href: 'https://github.com/memess2001/project-GRTA-vision' }
    ]
  },

  p03: {
    body:
      '<p>This question became a three-step program, the <strong>geometry of self</strong>: can the boundary between agents be read off the Fisher&ndash;Rao geometry of what each agent does, rather than where it is?</p>' +
      '<ul>' +
        '<li><strong>Rung 1, planted boundaries.</strong> In swarms, the geometry finds sub-populations that the usual order parameter cannot see. <a href="#p07">#07</a></li>' +
        '<li><strong>Rung 2, boundaries before behavior.</strong> In societies of LLM agents, the boundary appears in the geometry before it appears in what agents do. <a href="#p25">#25</a></li>' +
        '<li><strong>Rung 3, boundaries nobody planted.</strong> In artificial-life worlds where selves emerge on their own, the detector works as a measuring instrument but not yet as a discovery tool. <a href="#p06">#06</a></li>' +
      '</ul>'
  },

  p04: {
    body:
      '<p>The plan: follow the intrinsic dimension (TwoNN), extrinsic curvature and persistent homology of an RL agent&rsquo;s representations while it learns to report its own confidence, and ask whether a &ldquo;fold&rdquo; appears when calibration does.</p>' +
      '<p>So far the geometry pipeline passes all 13 sanity checks on manifolds with known answers. The RL agent itself has not been run yet.</p>'
  },

  p06: {
    media: {
      type: 'video',
      src: 'assets/media/pps_cells.mp4',
      poster: 'assets/media/pps_cells.jpg',
      alt: 'Animation of a Primordial Particle System in which membrane-bound cells condense out of a random gas',
      caption: 'Primordial Particle System: cells with a self-drawn membrane condense out of a random gas. Motion geometry does not find these cells; position does.'
    },
    body:
      '<p>If a self is something that maintains its own boundary, the boundary should show up in geometry. In classic Lenia it does: sensitivity to perturbation concentrates in a &ldquo;collar&rdquo; around a creature rather than filling its body, and with two creatures in one field the spectral gap collapses. That is a wall between two selves that nobody planted.</p>' +
      '<p>Then I tried four worlds where selves emerge on their own: Flow Lenia, Primordial Particle Systems, Sensorimotor Lenia and Vicsek fission. None gave a clean population-level positive. The negatives were checked against positive controls (the same pipeline recovers planted signatures perfectly), and every apparent positive collapsed into a confound: body size, run provenance, a weak baseline.</p>' +
      '<p>The honest map: the detector measures boundaries it is told about; discovering emergent selves is still open.</p>'
  },

  p07: {
    body:
      '<p>Give each agent in a swarm a small probabilistic policy and look at the Fisher&ndash;Rao geometry of those policies. When half the swarm is noisy and half is calm, curvature statistics separate the two groups even where the classical order parameter (polarization) looks exactly like a uniform swarm. Clustering on pairwise Fisher&ndash;Rao distances recovers the hidden sub-populations without labels; the result holds across swarm sizes and for an attention-based policy, and the key statistic passes a permutation test against trivial explanations.</p>' +
      '<p>Along the way: the scalar most people would reach for, the trace of the Fisher matrix, has an additive floor that had manufactured one of my own earlier results. The paper uses decomposed statistics instead.</p>' +
      '<p class="pd-note">Manuscript complete; not yet published.</p>'
  },

  p10: {
    body:
      '<p>1,470 RL runs (MiniGrid &times; REINFORCE / DQN / PPO &times; seven model sizes &times; up to 15 seeds) asking whether tiny agents have capability sweet spots.</p>' +
      '<p>The experiments are complete, but my own audit found a flaw in the premise: with this observation encoding, the smallest network the setup can build already has 162 parameters, so the &ldquo;10&ndash;30 parameter&rdquo; regime was never actually tested. The question stays open; the next version needs a different encoding.</p>'
  },

  p11: {
    body:
      '<p>Is the furthest horizon a sequence model can predict set by the roughness of its error trajectory (path signatures, p-variation) rather than by static curvature?</p>' +
      '<p>The LSTM &rarr; Lorenz pipeline runs and gives 100&ndash;160-step horizons, but at one seed the relation to the classic Lyapunov baseline is inconclusive. More seeds before any claim.</p>'
  },

  p19: {
    body:
      '<p>An open question I want to work on; no experiments yet.</p>' +
      '<p class="pd-note">GRTA, the dreaming AI in <em>Maniac</em>, gave its name to my dreaming-agent project: <a href="#p26">#26</a>.</p>'
  },

  p21: {
    body:
      '<p>An open question; no experiments yet.</p>' +
      '<p>Current sketch, <strong>Tierrax</strong>: a blank-slate digital world with conserved matter and energy, open-ended chemistry, and organisms that start without any pretrained language prior, to see whether culture appears and how much of it survives across generations.</p>'
  },

  p22: {
    body:
      '<p>Train small vision agents under different survival pressures (fruit, mushrooms, navigation) and with different numbers of cone types, then compare the Fisher&ndash;Rao geometry of their colour judgements with human CIELAB space.</p>' +
      '<p>First step done: the CIELAB metric tensor is built, and the colour geometry is measurably anisotropic (&Vert;&Delta;G&Vert;/&Vert;G&Vert; = 0.76), in line with recent evidence that human colour space is not Riemannian.</p>'
  },

  p24: {
    media: {
      type: 'img',
      src: 'assets/lenia_creature_gallery.png',
      alt: 'Six colorful Lenia creatures discovered across different growth functions and kernels',
      caption: 'Six Claude-discovered Lenia creatures across different growth functions and kernels.'
    },
    body:
      '<p>An LLM proposes Lenia update rules (new growth functions, kernels on flat and curved geometries, open-form expressions) and a quality-diversity archive keeps the ones that produce life-like creatures.</p>' +
      '<p>125,000+ evaluations across 28 kernels and 16 growth functions. A three-track ablation (parametric / LLM-guided / random symbolic) separates what the function space, the templates and the LLM each contribute. The search also found a curvature-sensitive growth term, cos(4&pi;&nabla;&sup2;A), that lies outside the standard family G(K&lowast;A) with admissible kernels.</p>' +
      '<p class="pd-note">ALIFE 2026 (with Mingyang Song) &middot; condensed version at Physics for AI 2026.</p>',
    links: [
      { label: 'Read the paper', href: 'https://github.com/memess2001/lenia-search/blob/main/ALIFE2026_fp259_camera_ready.pdf' },
      { label: 'Code & archives', href: 'https://github.com/memess2001/lenia-search' },
      { label: 'Live simulator', href: 'https://memess2001.github.io/lenia-playground/' }
    ]
  },

  /* ---------------- added 2026-12 ---------------- */

  p25: {
    body:
      '<p>Two groups of LLM agents share the same names, jobs and cities but carry different personality prompts. Looking only at their next-token distributions on neutral prompts, never at what they say, Fisher&ndash;Rao distances plus spectral clustering recover the groups at every model size tested, including sizes where their behaviour is still indistinguishable. Behavioural differences only emerge as models grow; the geometric boundary is there first.</p>' +
      '<p>Geometry and behaviour even rank personality traits in opposite orders, so they are measuring different things. When the agents talk to each other they individuate rather than polarize. The effect replicates across two model families and works from top-k log-probabilities alone, so it applies to closed APIs.</p>' +
      '<p class="pd-note">Manuscript; scaling to larger models next. Rung 2 of <a href="#p03">#03</a>.</p>'
  },

  p26: {
    media: {
      type: 'video',
      src: 'assets/media/collapse_cinema_s0.mp4',
      poster: 'assets/media/collapse_cinema_s0.jpg',
      alt: 'Split-screen film: the agent’s free-running dream, reality under the same actions, and their difference',
      caption: 'Collapse Cinema: the agent’s dream (left) vs. reality under the same actions (middle). The dream turns a lake shore into grassland, a whole-scene swap rather than objects breaking first.'
    },
    body:
      '<p><a href="#pB">Boiling Frog</a> watched the world drift; this watches the agent&rsquo;s own imagination drift. DreamerV3 agents trained on Crafter roll their world model forward on its own outputs (they dream), and I ask whether the divergence from reality is detectable, what the dream contains, and whether the agent knows.</p>' +
      '<p>After a series of kill-checks, the result that survives is a dissociation: whether a state is dreamt or real can be decoded from the agent&rsquo;s internals, but nothing in its behaviour uses it. An early decoding result turned out to be mostly a clock: the agent knows how long it has been dreaming, not that it is dreaming. <em>They have the clock, not the flag.</em> Frame by frame, a dream does not break at objects first; it swaps whole scenes, such as biomes trading places or day turning into night.</p>' +
      '<p class="pd-note">Manuscript: &ldquo;Decodable but Unused.&rdquo;</p>'
  },

  p27: {
    body:
      '<p>A position paper with Mingyang Song. A communication advantage in a multi-agent system should not count as system-level reasoning unless five requirements hold together: identifiable tasks, calibrated primitive steps, communication-preserving controls, artifact decomposition, and positive controls.</p>' +
      '<p>We work through the standard on a deliberately simple symbolic &ldquo;Chinese City&rdquo;, including the artifacts that can masquerade as emergence.</p>' +
      '<p class="pd-note">Manuscript.</p>'
  },

  p28: {
    body:
      '<p>My main line. <strong>Project Dynamics</strong> treats every training run as a data point: a small language for specifying data, model, optimizer and protocol; parametric data generators; and a detector for loss-curve shapes, emergence timing, representation geometry and scaling exponents. A first milestone: predicting when grokking starts from the task configuration alone, and checking how that transfers across width under &mu;P.</p>' +
      '<p><strong>Tycho</strong> turns this into a survey: many small runs plus public pretraining checkpoint trajectories (Pythia, OLMo-2), observed with one calibrated instrument, including the refined-information decomposition from information geometry. Pre-registered, with key results re-derived by an independent second analysis.</p>'
  },

  p29: {
    body:
      '<p>A side curiosity: how small can a language model be before it is just a lookup table? At about ten thousand parameters, a byte-level transformer trained on children&rsquo;s stories and a pruned n-gram model with the same budget come out roughly even, and which one wins depends on how you count parameters: fp32 bytes, bf16 bytes, or description length. Under one-pass online (prequential) coding, the counting model wins at every budget tested.</p>' +
      '<p>Learning-rate tuning flips results, seed variance is larger than most effects, and when sampled neither system really talks: at temperature 1 everything is word salad, and greedy decoding just loops. The sampler speaks for the model. Inconclusive by its own pre-registered rules, which is the finding: at this scale, the yardstick decides the answer.</p>'
  },

  p30: {
    media: {
      type: 'img',
      src: 'assets/media/fly_dance.jpg',
      alt: 'A 3D fruit fly in an observation porthole, driven by a whole-CNS spiking simulation',
      caption: 'The body in the porthole is driven by 164 motor neurons of the simulated CNS.'
    },
    body:
      '<p>I ran the full male <em>Drosophila</em> central nervous system connectome (MaleCNS v1.0: 165,122 neurons, 6.2 million connections) as a leaky integrate-and-fire network, played it a song through its 53 olfactory glomeruli, and read the motor neurons out into a 3D body.</p>' +
      '<p>43 of the 53 inputs make it move, and 41 of those 43 produce <em>the same dance</em>. Two glomeruli (VA1v and VM6v) produce a different one, almost entirely through a wing-depressor burst (from 4 spikes to 556). Calling that courtship song is tempting, but courtship song is one-sided and this is perfectly symmetric, so I don&rsquo;t. About 98% of the motion is common to every input; the remaining 2% still tells inputs apart. A measurement of the model, not of the fly.</p>' +
      '<p class="pd-note">Data: MaleCNS v1.0 (Cell, 2026), CC-BY. Model: Shiu et al. (Nature, 2024).</p>',
    links: [
      { label: 'Play it (page in Chinese)', href: 'fly-dance/' }
    ]
  },

  p31: {
    body:
      '<p>An open question; no experiments yet.</p>' +
      '<p>Treat each emergent language as an organism competing for territory on a grid, and give its speakers a wake&ndash;sleep cycle in which they recombine the day&rsquo;s utterances. Does dreaming help a language spread and regularize, or does it collapse into self-referential noise?</p>'
  },

  p32: {
    body:
      '<p>An open question; no experiments yet.</p>' +
      '<p>Pressure a solver and a receiver with description-length compression across a whole library of tasks, and reset the receiver every few generations so the code has to stay learnable. Does a discrete, compositional, non-human reasoning medium appear, and can we still translate it back?</p>'
  },

  p33: {
    body:
      '<p>An open question; no experiments yet.</p>' +
      '<p>Build conversations that loop back on themselves (assume X, explicitly retract X, ask the original question) and measure, in Fisher&ndash;Rao terms, how far the model&rsquo;s internal state fails to come back. If the residue is low-rank, can it be reset at inference time? And does the geometry warn before activation steering tips a model into collapse?</p>'
  }
};
