const PROJECT_GUIDE = {
  "taper-lock-node": {
    steps: [
      [
        "Bring the pieces together",
        "The crane holds the upper column while the joint is aligned. Move the slider to lower it toward the waiting socket.",
      ],
      [
        "Let the slopes guide it",
        "The sloping faces guide the column toward the centre as it descends. This is the part intended to reduce manual alignment.",
      ],
      [
        "Rest on the shoulder",
        "Once seated, the flat steel shoulder carries the downward load. Follow where the upper and lower pieces meet.",
      ],
      [
        "Slide the lock into place",
        "The wedge holds the seated joint against separation. Move back through the steps to see seating and locking as separate actions.",
      ],
    ],
    result: { value: "38 to 5.5 min", note: "The reported time a crane held each joint during rig trials." },
    title: "Self-aligning steel joint",
    summary:
      "A steel joint designed to shorten crane waiting time. Matching cone faces guide the column into place, and one wedge holds it together.",
    how: "As the upper column lowers, sloping faces guide it toward the centre. A flat steel shoulder carries the downward load, while a captive wedge resists separation. The project reports bench pull tests and timed rig trials.",
    limit: "Repeated earthquake loading has not been tested.",
  },
  "kerf-box-beam": {
    steps: [
      [
        "Start with a flat sheet",
        "The sheet takes less shipping space before it becomes a beam. Move the slider to begin folding its sides.",
      ],
      [
        "Bend along the slots",
        "Slots leave small steel bridges along each fold. These let the sheet bend while its panels stay joined.",
      ],
      [
        "Bring the edges together",
        "Teeth along the open edges help the sides line up. Keep folding to see those edges approach each other.",
      ],
      ["Close the box", "The closed sides form a hollow beam. The proposed assembly then needs its seam secured."],
    ],
    result: {
      value: "38 vs 240",
      note: "The shipping model fits 38 hollow beams or 240 flat sheets on one truck. Each makes a six-metre beam.",
    },
    title: "Steel beams that ship flat",
    summary:
      "Flat steel sheets take less truck space than hollow beams. Rows of laser-cut slots let the sheet fold into a box with interlocking edges.",
    how: "Small bridges of steel remain along each fold line. Teeth along the open edge guide the sides together, and the closed seam gives the beam its box shape. The project reports a shop pilot and bending tests.",
    limit: "The team has yet to test how the beam handles repeated loads from a moving crane.",
  },
  "rapid-geobinder": {
    steps: [
      [
        "Make room for the next pour",
        "Concrete must gain enough strength before workers can remove its mould. The temperature control explores how long that wait may be.",
      ],
      [
        "Pack the grains closely",
        "Fine particles fill gaps between larger sand grains, so the mix needs less water. This step keeps the same temperature while explaining the recipe.",
      ],
      [
        "Check when lifting can begin",
        "At this temperature, the model estimates when the concrete reaches the stated lifting strength. That estimate helps plan when the mould might be used again.",
      ],
      [
        "Try a cold morning",
        "Lower temperatures change how quickly strength develops. Compare the time it takes to reach the same strength on a warmer day.",
      ],
    ],
    result: {
      value: "162 samples",
      note: "The project reports crushing concrete cylinders to check strength at different ages and temperatures.",
    },
    title: "Fast-setting concrete binder",
    summary:
      "A concrete binder intended to free precast moulds sooner without steam heating. A slag and clay blend works with tightly packed sand.",
    how: "Fine particles fill spaces between larger sand grains, reducing the water the mix needs. The binder develops early strength while a retarder keeps it workable for a limited time. The project reports cylinder tests and a trial batch.",
    limit: "Tests of how well the binder grips tensioned steel are still underway.",
  },
  "mill-eye-dock": {
    steps: [
      [
        "Check what arrived",
        "The steel and its supplier report both need checking before cutting starts. A bundle can look suitable and still have the wrong material details.",
      ],
      [
        "Measure the beam end",
        "The scan checks the shape of the steel section. Use the slider to explore a change in the upper flange, the wide part across its top.",
      ],
      [
        "Spot a tilted flange",
        "A flange that tilts too far can cause trouble in the cutting equipment. Compare its angle with the scanner line.",
      ],
      [
        "Check the steel record too",
        "Shape is only one part of receiving inspection. Strength and chemistry checks use the supplier report, which the physical sketch does not show.",
      ],
    ],
    result: {
      value: "42 of 42",
      note: "The project reports finding every fault deliberately planted in a trial. Other defects could still slip through.",
    },
    title: "Incoming steel inspection",
    summary:
      "A receiving check aims to catch unsuitable steel before it reaches the saw. It combines a laser shape scan with checks of the mill report.",
    how: "The scanner measures the end profile of a steel bundle. Software reads the supplier report and checks strength, chemistry and bundle identity against stated rules. A receiving lead reviews any hold before deciding what happens to the bundle.",
    limit: "Reliable scanning through heavy ice or loose surface scale is not established.",
  },
  "pooled-cut-nest": {
    steps: [
      [
        "Look at one job alone",
        "Large parts can leave gaps too small for other parts in the same job. Those spaces may become scrap.",
      ],
      [
        "Bring other jobs into the plan",
        "Smaller approved parts from other jobs can fill those gaps. Increase the slider to see more pieces share the plate.",
      ],
      [
        "Share suitable cut lines",
        "Parts with matching straight edges may share a cut. The drawing illustrates the layout, while the cutting plan must check which edges can be shared.",
      ],
      [
        "Keep the jobs easy to sort",
        "Combining jobs also means sorting the finished pieces. The proposed workflow marks each part so workers can return it to the right job.",
      ],
    ],
    result: {
      value: "18.4% to 3.2%",
      note: "The reported share of scrap fell when the shop combined cutting plans across jobs.",
    },
    title: "Shared cutting plans",
    summary:
      "A cutting planner reduces wasted plate by arranging parts from several jobs together. Small parts fill spaces left between larger ones.",
    how: "The planner combines approved parts of matching material and thickness. It checks that parts do not overlap and respects the material grain direction. Shared cut lines reduce separate cuts, while marked job codes help keep parts sorted.",
    limit: "The recorded workflow does not establish how well sorting works beyond six simultaneous jobs.",
  },
  "funi-floors": {
    steps: [
      [
        "Shape the underside",
        "A permanent form holds the thin concrete shell and ribs during casting. Turn the model to look under the flat floor surface.",
      ],
      [
        "Tighten the ties",
        "Heating the special metal ties makes them pull tight in the model. They contain the outward push of the arched floor.",
      ],
      [
        "Check the column connection",
        "The floor must transfer its load into the columns without breaking through around them. This step introduces the reinforcing collar at each support.",
      ],
      [
        "Explore a possible leak check",
        "The project also studies electrical measurements through the carbon layer to detect coolant leaks. The sketch does not demonstrate a working sensor.",
      ],
    ],
    result: {
      value: "76% less concrete",
      note: "The model compares the volume of concrete in an arched floor with a 310 mm solid slab.",
    },
    title: "Arched concrete floor panels",
    summary:
      "A floor model uses an arched concrete shape to carry loads with less material. Heated metal ties tighten the panel and contain its outward push.",
    how: "A thin permanent form supports the concrete shell and its ribs. In the model, heating special metal strips makes them pull tight as they recover their shape. The calculations also check column supports, floor vibration and a proposed electrical leak sensor.",
    limit:
      "With racks on only part of the floor, the model puts more force on a column connection than it can carry. A full-size fire test is still open.",
  },
  "funi-frame": {
    steps: [
      [
        "Start with the roof",
        "The curved roof carries load and is intended to release heat toward the sky. Rotate the hall to see its shell and supports.",
      ],
      [
        "Keep heat from crossing the wall",
        "The proposed wall combines insulation and heat storage. Its connections matter because they can also provide paths for heat to cross.",
      ],
      [
        "Use warmth from the servers",
        "Warm server water supplies heat to a cooling machine in the model. Move through the stages to follow the proposed cooling route.",
      ],
      [
        "Store heat for later",
        "Several stores would absorb heat at different temperatures. The vessels and pipes illustrate the proposed cooling system.",
      ],
    ],
    result: {
      value: "1.074×",
      note: "At the proposed operating point, the model uses 1.074 units of total power for each unit the servers use.",
    },
    title: "Cooling a data centre",
    summary:
      "A building model aims to reduce data centre cooling demand. It combines roof cooling, heat storage and a chiller driven by warm server water.",
    how: "Warm water from the servers supplies heat to a cooling machine. The roof releases heat toward the night sky, while several stores absorb heat for later use. The model checks the temperatures needed for cooling and how the structure limits vibration.",
    limit: "A physical test still needs to show whether the cooling system works at the proposed water temperatures.",
  },
  optifab: {
    steps: [
      [
        "Explore very low server load",
        "At low load, the model has too little server heat to drive the proposed cooling machine. Another cooling route must take over.",
      ],
      [
        "Try a partly occupied campus",
        "Change the load to see how the balance between server heat and cooling needs shifts. The model checks that balance as well as total power.",
      ],
      [
        "Leave room below the limits",
        "The operating rule checks several limits together. A comfortable result in one check cannot make up for exceeding another.",
      ],
      [
        "Check full server load",
        "More running servers produce more heat and use stored cooling sooner during an outage. Compare the operating results as you lower the load again.",
      ],
    ],
    result: {
      value: "About 15 minutes",
      note: "The model estimates how long stored cooling could cover a power loss at full server load.",
    },
    title: "Data centre operating model",
    summary:
      "How long can the servers keep running if cooling stops? The model compares the heat they release with the spare cooling held in storage.",
    how: "The model tracks server load, cooling temperatures and stored thermal energy together. A software rule accepts or refuses proposed states against those limits. Its recorded software checks do not show that a physical plant follows the rule.",
    limit: "The software has yet to control a working cooling plant.",
  },
  "venturi-collars": {
    steps: [
      [
        "Start with a small power source",
        "The study found that a thin vibrating film alone supplied too little power for the proposed sensor. The sketch instead shows reeds carrying magnets.",
      ],
      [
        "Speed up the air locally",
        "The narrowed passage makes the air move faster through the throat. This may help the reeds begin moving when the main duct flow is low.",
      ],
      [
        "Move magnets past coils",
        "A magnet moving past a coil generates electricity. Increase the slider to see the illustrative reeds flex more as airspeed rises.",
      ],
      [
        "Account for the pressure cost",
        "Taking energy from airflow also affects the duct. The widening exit is intended to recover some pressure, and the calculator checks the remaining loss.",
      ],
    ],
    result: {
      value: "0.924 milliwatts",
      note: "The model predicts this much power when air moves at four metres per second.",
    },
    title: "Sensors powered by moving air",
    summary:
      "A duct collar model explores powering small sensors from moving air. A narrowed passage makes flexible reeds flutter past electrical coils.",
    how: "Each reed carries a small magnet, whose motion past a coil generates electricity. The passage widens again downstream to recover some air pressure. The model compares the expected power with sensor demand and the added pressure loss.",
    limit: "Power output has not been measured on a real duct test rig.",
  },
  "impedence-analyzers": {
    steps: [
      [
        "Ask how many readings are needed",
        "A long sweep measures the material at many electrical frequencies. Move the slider to change the number of sample points.",
      ],
      [
        "Try a shorter sweep",
        "The proposed schedule uses seven chosen frequencies. The model compares that smaller set with the longer sweep.",
      ],
      [
        "Look for measurement errors",
        "Poor probe contact and cable effects can distort a reading. The software checks for those effects as well as fitting the material response.",
      ],
      [
        "Know what a fit can miss",
        "Some changes can hide inside an apparently good model fit. More sample points alone do not establish that every defect will be found.",
      ],
    ],
    result: { value: "7 frequencies", note: "The model samples seven points in place of a full sweep of fifty." },
    title: "Faster electrical material checks",
    summary:
      "A measurement model uses seven electrical frequencies instead of fifty. It aims to shorten material checks while flagging some probe and cable errors.",
    how: "A small alternating current probes how a material responds at different frequencies. The software fits that response to a model and looks for signs of poor contact or stray cable effects. The recorded study also shows a defect that can hide inside an apparently good fit.",
    limit: "The error checks have not been validated against real probe-contact hardware.",
  },
  "cfrp-truss": {
    steps: [
      [
        "Add a strip under the beam",
        "Carbon fibre reinforcement takes some tension when the concrete beam bends. Adhesive alone may allow the strip to peel away.",
      ],
      [
        "Help transfer the force",
        "Angled ties are intended to carry force where the adhesive connection is under strain. Move the slider to bring the anchor kit closer to the beam.",
      ],
      [
        "Check the anchors as a group",
        "Nearby anchors share a limited region of concrete. The calculation checks how the group carries the load.",
      ],
      [
        "Include tension and installation needs",
        "The model also considers initial tension, adhesive quantity and electrical sensing through carbon. These need separate checks beyond fitting the kit around the beam.",
      ],
    ],
    result: {
      value: "12 anchors",
      note: "The example checks how twelve angled anchors share the force at the end of a carbon strip.",
    },
    title: "Anchored carbon fibre reinforcement",
    summary:
      "A beam retrofit model adds carbon fibre strips and angled anchors. The anchors are intended to stop the added reinforcement peeling away from concrete.",
    how: "The carbon reinforcement takes some of the tension as the beam bends. Angled anchors transfer force into the concrete where adhesive alone may not be enough. The model also explores initial tension and electrical measurements through the carbon.",
    limit: "The adhesive anchor group has not undergone a physical pull-out test.",
  },
  "cfrp-strengthening": {
    steps: [
      [
        "Begin with stated inputs",
        "The calculator starts with a described beam, material properties and load. The slider changes the bending demand used in the strength comparison.",
      ],
      [
        "Compare with a worked example",
        "The recorded calculation matches ten values in a published example. This comparison checks the arithmetic. Physical testing is still needed.",
      ],
      [
        "Keep the failing check visible",
        "The example fails a concrete stress check under normal use. Passing the separate bending strength check does not remove that failure.",
      ],
      [
        "Check how the steel responds",
        "The calculation works out the steel stress instead of assuming it has reached its limiting value. This matters when changing the amount of reinforcement.",
      ],
    ],
    result: {
      value: "10 values matched",
      note: "The calculation reproduces a published example, including a stress check that fails under normal use.",
    },
    title: "Concrete beam strengthening checks",
    summary:
      "A calculator checks concrete beams strengthened with carbon fibre. It prints each result against its limit, including a failing service-stress check.",
    how: "The script reads a stated beam description and follows published strengthening equations. It reports bending strength and stress checks separately, so passing one check does not hide a failure elsewhere. The recorded run matches ten values in a published worked example.",
    limit: "No physical beam has been tested to validate this calculator.",
  },
  "fibral-rigidity": {
    steps: [
      [
        "Build a repeating framework",
        "The model joins carbon struts into a repeating lattice. Rotate the specimen to see how its members connect.",
      ],
      [
        "Allow the joints to move",
        "Internal joints can shift as the lattice is loaded, reducing its stiffness. The study accounts for this movement.",
      ],
      [
        "Redistribute the material",
        "The slider changes the relative cross sections of different struts. The model studies how that choice affects resistance to compression from all sides.",
      ],
      [
        "Choose what loading matters",
        "The best ratio for loading in one direction differs from the best ratio for compression from all sides. Bracing and joint movement also affect the result.",
      ],
    ],
    result: {
      value: "22% less stiffness",
      note: "In one model, joints that can move reduce stiffness by about a fifth when the struts have equal cross sections.",
    },
    title: "Carbon lattice stiffness model",
    summary:
      "A mathematical model studies how carbon struts share load. Changing the relative thickness of different struts changes stiffness for the same material use.",
    how: "The calculations treat a repeating framework as a larger material. Its internal joints can move as it is loaded, reducing stiffness even when each strut stretches as expected. The model finds different thickness ratios for resisting compression from all sides and loading in one direction.",
    limit: "The ideal model has not been validated by measurements of a real lattice and its joints.",
  },
  "cfrp-masts": {
    steps: [
      [
        "Make space for packing",
        "A fixed mast takes up its full length during transport. Move the slider back to see the shorter packed arrangement.",
      ],
      [
        "Use hollow carbon members",
        "Thin carbon tubes carry compression in the proposed mast. Their hollow shape is part of the model, although the sketch shows their outer surfaces.",
      ],
      [
        "Tighten the diagonal ties",
        "The cables go slack during packing and tighten as the mast extends. Follow the diagonals as the distance between the frames grows.",
      ],
      [
        "Compare the extended structure",
        "The model compares weight, bending stiffness and movement with temperature after deployment. The sketch illustrates the arrangement and does not test those predictions.",
      ],
    ],
    result: { value: "59% lighter", note: "The model compares a five-metre carbon mast with a titanium design." },
    title: "Folding carbon fibre masts",
    summary:
      "A mast model explores lighter structures that pack into a shorter bundle. Thin carbon tubes carry compression, while cables tighten when extended.",
    how: "The cables go slack when the mast is packed and become taut at full extension. The model calculates how the extended structure resists bending and twisting. It also compares mass and temperature-driven movement with aluminium and titanium structures.",
    limit: "Repeated folding and deployment have not been tested on physical hardware.",
  },
  "graph-fab": {
    steps: [
      [
        "Start with an open question",
        "This project has no working checker or performance result yet. The layers in the sketch illustrate a possible study.",
      ],
      [
        "Define a check others can repeat",
        "A first study needs clear inputs and a comparison with published work. It also needs deliberately bad cases that the checker rejects.",
      ],
      [
        "Test before transferring a result",
        "A result from a mathematical structure does not establish the performance of a graphene material. A material study needs its own calculation and measurements.",
      ],
      [
        "Choose the first study",
        "The next step is to define a narrow question that can be checked. Move the slider to see the individual layers.",
      ],
    ],
    result: {
      value: "No results yet",
      note: "This project has a research note. A working model is still to come.",
    },
    title: "Graphene research",
    summary:
      "The team plans to study graphene as a material. Its first step is to build a calculation that other people can repeat.",
    how: "A future study would need stated inputs, a comparison with published work and checks that reject deliberately bad cases. There is no performance output to interpret here.",
    limit: "No working checker or measured graphene result is recorded.",
  },
};
