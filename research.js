const RESEARCH_NOTES = {
  "radiative-transfer-chandrasekhar-certs": {
    topic: "Heat & fluids",
    revision: "3b952c3d928c3324f67b51d8710b0c366d4ddd27",
    name: "Radiative heat transfer",
    title: "Can a model lose heat inside a closed room?",
    plain:
      "Imagine three walls of equal area exchanging heat. Each sends half its radiation to each of the other two. Now change one wall’s split to 75% and 25%. Every ray still reaches a wall, yet the model loses energy because the two directions of exchange no longer agree.",
    technical:
      "In a three-surface enclosure with unit areas, changing the first row of view factors from (0, ½, ½) to (0, ¾, ¼) breaks reciprocity. The row sums remain one and the radiosity equations hold, yet the net outward heat rate is 1/5 in the example’s units. The study also tests discrete ordinates in absorbing and scattering media.",
  },
  "quantum-scattering-transfer-certs": {
    topic: "Light & fields",
    revision: "ef2716c1992da7922886cae4aefc2b7ab9d5a040",
    name: "Quantum scattering",
    title: "How can a wave pass through two barriers that each reflect almost all of it?",
    plain:
      "A wave can bounce back and forth between two barriers. At just the right spacing, the waves travelling back towards the source cancel each other. In one example, each barrier alone lets through less than one part in a million. Together they let the whole wave through.",
    technical:
      "The project checks current conservation and reciprocity for one-dimensional transfer matrices. Two identical delta barriers have unit transmission when cos φ + g sin φ = 0, where φ is the phase between them and g is their dimensionless strength. Separate examples compare rounding errors in long stacks.",
  },
  "magnetohydrodynamics-alfven-certs": {
    topic: "Light & fields",
    revision: "93e37f13ff777a8184638aaa938b81bf0959381e",
    name: "Waves in magnetic fluids",
    title: "How does a magnetic field carry a wave through a conducting fluid?",
    plain:
      "Imagine a ripple travelling along a magnetic field in a hot, electrically charged gas. The project checks how the motion of the gas relates to the field and how energy passes between them.",
    technical:
      "The ideal magnetohydrodynamics model checks Elsässer invariants, rotational discontinuities and the ordering of magnetosonic wave speeds. Grid examples track magnetic divergence and energy transfer.",
  },
  "elastoplastic-yield-vonmises-certs": {
    topic: "Solids & waves",
    revision: "b99a698d2b7fd676c3806c34c38d43ae96f98934",
    name: "Permanent deformation",
    title: "When does a solid stop springing back?",
    plain:
      "A small bend can disappear when the load comes off. A larger one can leave a permanent change. The project compares two rules for predicting where that change begins when a solid is pulled or squeezed in several directions.",
    technical:
      "The project compares von Mises and Tresca yield surfaces for isotropic, perfectly plastic solids at small strain. Rational examples check Drucker stability and the Prandtl–Reuss radial return for qualifying trial stresses.",
  },
  "fluid-compressible-shock-certs": {
    topic: "Heat & fluids",
    revision: "a54d7111a656f5704dcbc4f2d06ad7d323921eca",
    name: "Shock waves in gas",
    title: "Can the energy balance add up for an impossible shock wave?",
    plain:
      "The project follows gas across a sudden change in pressure. One example balances mass, momentum and energy but would require entropy to decrease. The second law of thermodynamics rules it out.",
    technical:
      "For a calorically perfect gas, the records test normal and oblique shock jumps, sonic choking and finite-volume conservation. Expansion shocks isolate the entropy condition from the three conservation laws.",
  },
  "control-kalman-riccati-certs": {
    topic: "Signals & control",
    revision: "8f26fb276bd34a7fedfeab8ba6b213a75ae1f0d3",
    name: "Tracking noisy signals",
    title: "How much should a tracker trust its latest reading?",
    plain:
      "A tracker weighs a prediction against a noisy reading. It also keeps track of how uncertain its estimate is. The project shows how rounding can make that uncertainty impossible, even when the individual numbers look reasonable.",
    technical:
      "Discrete Kalman filters combine predictions with measurements. The project compares covariance updates under rational and floating-point arithmetic. In the reported rounding examples the Joseph form preserves positive definiteness. Other checks cover smoothing and discrete algebraic Riccati equations.",
  },
  "heat-diffusion-cranknicolson-certs": {
    topic: "Heat & fluids",
    revision: "7dec77496c34c9d78191786e0905faceff467373",
    name: "Heat diffusion",
    title: "Can a cooling model overshoot the coldest point?",
    plain:
      "Start with one warm cell between cooler neighbours. As heat spreads, the overall temperature differences shrink. In one calculation, the warm cell drops below every starting temperature. The example shows why checking the overall trend can miss a local error.",
    technical:
      "A five-cell Crank–Nicolson step reduces squared energy from 1 to 41/121 while the central value changes from 1 to −1/11. The example separates energy stability from positivity. A C verifier checks the rational updates after clearing denominators.",
  },
  "robotics-inverse-kinematics-certs": {
    topic: "Motion & robotics",
    revision: "ca9126e9b0112d76629114ff6551feecf235bdda",
    name: "Robot arm reach",
    title: "How many ways can a robot hold the same tool in place?",
    plain:
      "Try moving your elbow while keeping your hand still. A robot arm can also reach one target in several ways. The project gives eight joint settings for a six-joint arm that put the tool in exactly the same position and orientation.",
    technical:
      "Inverse kinematics recovers joint configurations from a target pose. The six-axis example has eight branches. Denavit–Hartenberg and product-of-exponentials calculations check the same forward pose. Further records examine singularities and static joint torques.",
  },
  "signal-filter-ztransform-certs": {
    topic: "Signals & control",
    revision: "2c6492630d5ff8516d93e61f422caf093934d121",
    name: "Digital filters",
    title: "Can rounding make a stable filter unstable?",
    plain:
      "A filter can smooth a noisy signal. Computers store its settings with limited precision. In one example, rounding makes a disturbance grow. Splitting the same calculation into three smaller stages keeps the filter stable.",
    technical:
      "Rounding one sixth-order denominator to binary32 moves a real pole outside the unit circle. Rounding three separate biquads preserves stability in the same example. Exact Jury tables check both representations.",
  },
  "quantum-optics-cavity-certs": {
    topic: "Light & fields",
    revision: "fde1f0770fdb9407950f74867053db0db08f1cf6",
    name: "Quantum optics",
    title: "What happens when light bounces between mirrors?",
    plain:
      "The model follows light as it splits into two paths, meets again and bounces between mirrors. It checks how rounding the numbers can change the prediction.",
    technical:
      "Python and C programs work with rational records for beam splitters, photon interference, optical cavities, atom-light coupling and squeezing. Integer propagation routines model optical modes and cavity rays.",
  },
  "structural-buckling-euler-certs": {
    topic: "Solids & waves",
    revision: "13c25727f7fac351dd313f5dbe5b32a23e55b5dc",
    name: "Beam mechanics",
    title: "When does a model beam bend or buckle?",
    plain:
      "A beam can bow sideways when its ends are pushed together. The project models that change and examines why a simulation can make a slender beam seem too stiff.",
    technical:
      "Rational calculations cover Euler–Bernoulli bending, reciprocal work, elastic buckling and Timoshenko shear locking. C routines compute stiffness products and energy forms for ideal linear beam models.",
  },
  "orbital-celestial-certs": {
    topic: "Motion & robotics",
    revision: "e1280c4a09bdde4b6e648bfea750ffa0ba5a8a18",
    name: "Orbital motion",
    title: "How does a simulation keep an orbit on track?",
    plain:
      "A simulation updates the position of an orbiting body one step at a time. The project compares these steps to see how the arithmetic affects the path.",
    technical:
      "Python and C programs use rational arithmetic for Kepler states, transfer calculations, symplectic time steps and rotating-frame equilibria. Integer lattice routines explore reversible orbital updates.",
  },
  "acoustics-elastodynamics-certs": {
    topic: "Solids & waves",
    revision: "25613881b8e3551c74ca7ecf2df4b68d4dd8b73b",
    name: "Sound and elastic waves",
    title: "How do waves move through a model material?",
    plain:
      "A wave can cross a material, travel along its surface or bounce back at a boundary. The models explore how each path depends on the material.",
    technical:
      "Rational calculations cover elastic stiffness, acoustic tensors, Rayleigh surface-wave roots and lossless pressure scattering. Python and C routines also advance an ideal elastic field on a staggered grid.",
  },
  "thermodynamics-cycles-certs": {
    topic: "Heat & fluids",
    revision: "f8c7393301bf6405d3bc47a17d9cc79438fe573c",
    name: "Heat and work",
    title: "How much heat can an engine turn into work?",
    plain:
      "The models trace heat through engines and refrigerators. They check how much useful work a cycle can produce and where energy becomes less useful.",
    technical:
      "Python and C calculations cover cycle bounds, entropy production, exergy loss, thermodynamic stability and reciprocal transport. A separate grid routine models coupled heat and charge near equilibrium.",
  },
  "electromagnetics-maxwell-certs": {
    topic: "Light & fields",
    revision: "2fd68795f5e4d78d969db67a30036794e7f7b0f6",
    name: "Electromagnetic fields",
    title: "What should stay unchanged as a model field evolves?",
    plain:
      "The calculations compare electric and magnetic fields seen by observers moving past each other. They also follow waves through channels that guide their motion.",
    technical:
      "Rational calculations cover Maxwell identities on Yee grids, Lorentz transformations, waveguide modes and scattering bounds. C routines advance periodic electromagnetic fields with fixed-point arithmetic.",
  },
  "fluid-vortex-certs": {
    topic: "Heat & fluids",
    revision: "9622dccfe5c101ca6800e54e555914ca3f4417a6",
    name: "Fluid motion",
    title: "How do model vortices move and interact?",
    plain:
      "One model follows a ring of swirling currents to see how each affects the others. Other calculations examine flow through pipes and the forces on an object in a stream.",
    technical:
      "Rational calculations cover point-vortex dynamics, stability of rings of point vortices, periodic velocity grids, cylinder lift and Poiseuille flow. C routines compute circulation, flux and vortex interactions.",
  },
  "kinematics-screw-certs": {
    topic: "Motion & robotics",
    revision: "0f0e92c62ec14aca10fef1b3f22aebe885dd49fc",
    name: "Robot and linkage motion",
    title: "Where can a linkage move, and where does it lose control?",
    plain:
      "The model follows linked parts as they turn and slide. It looks for positions where a robot arm or platform loses the ability to move in a particular direction.",
    technical:
      "Python and C programs work with rational screw motions, dual quaternions, linkage closure and manipulator singularities. An integer routine computes batches of robot-chain positions and orientations.",
  },
  "photonics-abcd-certs": {
    topic: "Light & fields",
    revision: "998b8023f43e90ce7e6a003ad5f2c48047af3e9e",
    name: "Light through optical layers",
    title: "How does light reflect, pass through layers or stay between mirrors?",
    plain:
      "A stack of thin layers reflects some light and lets the rest through. The calculations compare different stacks and track how they change the direction in which the light vibrates.",
    technical:
      "Python and C programs use rational arithmetic for Fresnel interfaces, dielectric stacks, ray matrices, cavities and polarization. Parameter sweeps explore layer transmission and cavity stability.",
  },
  "metamaterial-certs": {
    topic: "Solids & waves",
    revision: "a0f70fb7b9be96e154c3bea8640a00602f276497",
    name: "Waves and patterned materials",
    title: "How does a repeating pattern change waves and motion?",
    plain:
      "The models arrange bars and hinges in repeating patterns. The project studies which waves pass through each pattern and how a structure responds to a load.",
    technical:
      "Python and C programs use rational records for discrete wave bands, chiral chains, Kagome frames, hinge mechanisms and composite stiffness bounds. The calculations assume ideal structures.",
  },
};
