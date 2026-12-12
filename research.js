const RESEARCH_NOTES = {
  "quantum-optics-cavity-certs": {
    name: "Quantum optics",
    title: "What happens when light bounces between mirrors?",
    plain:
      "The model follows light as it splits into two paths, meets again and bounces between mirrors. It checks how rounding the numbers can change the prediction.",
    technical:
      "Python and C programs work with rational records for beam splitters, photon interference, optical cavities, atom-light coupling and squeezing. Integer propagation routines model optical modes and cavity rays.",
  },
  "structural-buckling-euler-certs": {
    name: "Beam mechanics",
    title: "When does a model beam bend or buckle?",
    plain:
      "A beam can bow sideways when its ends are pushed together. The project models that change and examines why a simulation can make a slender beam seem too stiff.",
    technical:
      "Rational calculations cover Euler–Bernoulli bending, reciprocal work, elastic buckling and Timoshenko shear locking. C routines compute stiffness products and energy forms for ideal linear beam models.",
  },
  "orbital-celestial-certs": {
    name: "Orbital motion",
    title: "How does a simulation keep an orbit on track?",
    plain:
      "A simulation updates the position of an orbiting body one step at a time. The project compares these steps to see how the arithmetic affects the path.",
    technical:
      "Python and C programs use rational arithmetic for Kepler states, transfer calculations, symplectic time steps and rotating-frame equilibria. Integer lattice routines explore reversible orbital updates.",
  },
  "acoustics-elastodynamics-certs": {
    name: "Sound and elastic waves",
    title: "How do waves move through a model material?",
    plain:
      "A wave can cross a material, travel along its surface or bounce back at a boundary. The models explore how each path depends on the material.",
    technical:
      "Rational calculations cover elastic stiffness, acoustic tensors, Rayleigh surface-wave roots and lossless pressure scattering. Python and C routines also advance an ideal elastic field on a staggered grid.",
  },
  "thermodynamics-cycles-certs": {
    name: "Heat and work",
    title: "How much heat can an engine turn into work?",
    plain:
      "The models trace heat through engines and refrigerators. They check how much useful work a cycle can produce and where energy becomes less useful.",
    technical:
      "Python and C calculations cover cycle bounds, entropy production, exergy loss, thermodynamic stability and reciprocal transport. A separate grid routine models coupled heat and charge near equilibrium.",
  },
  "electromagnetics-maxwell-certs": {
    name: "Electromagnetic fields",
    title: "What should stay unchanged as a model field evolves?",
    plain:
      "The calculations compare electric and magnetic fields seen by observers moving past each other. They also follow waves through channels that guide their motion.",
    technical:
      "Rational calculations cover Maxwell identities on Yee grids, Lorentz transformations, waveguide modes and scattering bounds. C routines advance periodic electromagnetic fields with fixed-point arithmetic.",
  },
  "fluid-vortex-certs": {
    name: "Fluid motion",
    title: "How do model vortices move and interact?",
    plain:
      "One model follows a ring of swirling currents to see how each affects the others. Other calculations examine flow through pipes and the forces on an object in a stream.",
    technical:
      "Rational calculations cover point-vortex dynamics, stability of rings of point vortices, periodic velocity grids, cylinder lift and Poiseuille flow. C routines compute circulation, flux and vortex interactions.",
  },
  "kinematics-screw-certs": {
    name: "Robot and linkage motion",
    title: "Where can a linkage move, and where does it lose control?",
    plain:
      "The model follows linked parts as they turn and slide. It looks for positions where a robot arm or platform loses the ability to move in a particular direction.",
    technical:
      "Python and C programs work with rational screw motions, dual quaternions, linkage closure and manipulator singularities. An integer routine computes batches of robot-chain positions and orientations.",
  },
  "photonics-abcd-certs": {
    name: "Light through optical layers",
    title: "How does light reflect, pass through layers or stay between mirrors?",
    plain:
      "A stack of thin layers reflects some light and lets the rest through. The calculations compare different stacks and track how they change the direction in which the light vibrates.",
    technical:
      "Python and C programs use rational arithmetic for Fresnel interfaces, dielectric stacks, ray matrices, cavities and polarization. Parameter sweeps explore layer transmission and cavity stability.",
  },
  "metamaterial-certs": {
    name: "Waves and patterned materials",
    title: "How does a repeating pattern change waves and motion?",
    plain:
      "The models arrange bars and hinges in repeating patterns. The project studies which waves pass through each pattern and how a structure responds to a load.",
    technical:
      "Python and C programs use rational records for discrete wave bands, chiral chains, Kagome frames, hinge mechanisms and composite stiffness bounds. The calculations assume ideal structures.",
  },
};
