(function () {
  'use strict';
  window.TAYA_MODEL_DATA = Object.freeze({
  "build": "V15",
  "status": "SIMULATED DATA ONLY",
  "modelStatus": "SIMULATED DATA ONLY",
  "serviceStatus": "SIMULATED DATA ONLY",
  "modelVersion": "SIM-DCE-2026.15",
  "scenarioVersion": "SIM-SVC-2026.15",
  "purpose": "Synthetic matched adolescent-parent/carer DCE inputs used to demonstrate population service design, separate predicted adolescent support and parent/carer endorsement, preference heterogeneity, individual personalisation and trusted-service navigation. These values are simulated and are not empirical findings.",
  "illustrativeNationalDceDyads": 1500,
  "attributes": {
    "wait": {
      "label": "How soon support starts",
      "short": "Start time",
      "help": "How long you would wait before your first support contact.",
      "levels": {
        "one_week": "Within 1 week",
        "two_weeks": "Within 2 weeks",
        "four_weeks": "Within 4 weeks"
      }
    },
    "mode": {
      "label": "How you meet",
      "short": "Contact",
      "help": "Whether appointments are by video, in person, or chosen by you.",
      "levels": {
        "choice": "You choose video or in person",
        "video": "Video appointments",
        "in_person": "In-person appointments"
      }
    },
    "support": {
      "label": "Professional support",
      "short": "Support",
      "help": "How much direct time you would have with a practitioner while using the support program.",
      "levels": {
        "self_guided": "Self-guided activities with practitioner help available if needed",
        "brief_weekly": "Online activities plus a 15-minute practitioner check-in each week",
        "structured": "45-minute practitioner sessions every two weeks plus between-session activities"
      }
    },
    "parent": {
      "label": "Parent or carer involvement",
      "short": "Parent involvement",
      "help": "How often a parent or carer would be involved in support discussions, within what the service considers appropriate.",
      "levels": {
        "youth_choice": "You decide when your parent or carer joins",
        "first_review": "Parent or carer joins the first meeting and a review meeting",
        "regular": "Parent or carer joins every second meeting"
      }
    },
    "continuity": {
      "label": "Who you see",
      "short": "Continuity",
      "help": "Whether you usually see the same practitioner or a practitioner from the same team.",
      "levels": {
        "same": "The same practitioner each time",
        "team": "A practitioner from the same team, which may vary"
      }
    },
    "cost": {
      "label": "Family cost per appointment",
      "short": "Family cost",
      "help": "The amount the family would pay for each appointment in this simulated research scenario.",
      "levels": {
        "zero": "$0",
        "twenty": "$20",
        "fifty": "$50"
      }
    }
  },
  "latentClasses": [
    {
      "id": "flexible_autonomy",
      "label": "Flexible autonomy",
      "prior": 0.33,
      "coefficients": {
        "wait": {
          "one_week": 0.55,
          "two_weeks": 0.2,
          "four_weeks": -0.5
        },
        "mode": {
          "choice": 1.25,
          "video": 0.2,
          "in_person": 0.05
        },
        "support": {
          "self_guided": 0.3,
          "brief_weekly": 0.65,
          "structured": 0.15
        },
        "parent": {
          "youth_choice": 1.45,
          "first_review": 0.1,
          "regular": -0.85
        },
        "continuity": {
          "same": 0.55,
          "team": 0
        },
        "cost": {
          "zero": 0.85,
          "twenty": 0.15,
          "fifty": -0.8
        }
      }
    },
    {
      "id": "fast_start",
      "label": "Fast start",
      "prior": 0.24,
      "coefficients": {
        "wait": {
          "one_week": 1.55,
          "two_weeks": 0.55,
          "four_weeks": -1.1
        },
        "mode": {
          "choice": 0.45,
          "video": 0.35,
          "in_person": 0.1
        },
        "support": {
          "self_guided": 0.2,
          "brief_weekly": 0.65,
          "structured": 0.4
        },
        "parent": {
          "youth_choice": 0.5,
          "first_review": 0.2,
          "regular": -0.3
        },
        "continuity": {
          "same": 0.35,
          "team": 0
        },
        "cost": {
          "zero": 0.65,
          "twenty": 0.1,
          "fifty": -0.65
        }
      }
    },
    {
      "id": "guided_continuity",
      "label": "Guided continuity",
      "prior": 0.27,
      "coefficients": {
        "wait": {
          "one_week": 0.4,
          "two_weeks": 0.35,
          "four_weeks": -0.45
        },
        "mode": {
          "choice": 0.35,
          "video": -0.05,
          "in_person": 0.45
        },
        "support": {
          "self_guided": -0.7,
          "brief_weekly": 0.35,
          "structured": 1.35
        },
        "parent": {
          "youth_choice": 0.35,
          "first_review": 0.45,
          "regular": 0.05
        },
        "continuity": {
          "same": 1.2,
          "team": 0
        },
        "cost": {
          "zero": 0.6,
          "twenty": 0.15,
          "fifty": -0.55
        }
      }
    },
    {
      "id": "family_partnership",
      "label": "Family partnership",
      "prior": 0.16,
      "coefficients": {
        "wait": {
          "one_week": 0.45,
          "two_weeks": 0.35,
          "four_weeks": -0.45
        },
        "mode": {
          "choice": 0.25,
          "video": 0,
          "in_person": 0.3
        },
        "support": {
          "self_guided": -0.45,
          "brief_weekly": 0.35,
          "structured": 0.85
        },
        "parent": {
          "youth_choice": -0.55,
          "first_review": 0.8,
          "regular": 1.25
        },
        "continuity": {
          "same": 0.75,
          "team": 0
        },
        "cost": {
          "zero": 0.7,
          "twenty": 0.1,
          "fifty": -0.7
        }
      }
    }
  ],
  "parentLatentClasses": [
    {
      "id": "guided_reassurance",
      "label": "Guided reassurance",
      "prior": 0.31,
      "coefficients": {
        "wait": {
          "one_week": 0.7,
          "two_weeks": 0.35,
          "four_weeks": -0.6
        },
        "mode": {
          "choice": 0.5,
          "video": 0.1,
          "in_person": 0.35
        },
        "support": {
          "self_guided": -0.7,
          "brief_weekly": 0.45,
          "structured": 1.35
        },
        "parent": {
          "youth_choice": 0.1,
          "first_review": 0.7,
          "regular": 0.95
        },
        "continuity": {
          "same": 1,
          "team": 0
        },
        "cost": {
          "zero": 0.8,
          "twenty": 0.2,
          "fifty": -0.75
        }
      }
    },
    {
      "id": "balanced_partnership",
      "label": "Balanced partnership",
      "prior": 0.28,
      "coefficients": {
        "wait": {
          "one_week": 0.75,
          "two_weeks": 0.4,
          "four_weeks": -0.6
        },
        "mode": {
          "choice": 0.65,
          "video": 0.2,
          "in_person": 0.25
        },
        "support": {
          "self_guided": -0.2,
          "brief_weekly": 0.7,
          "structured": 0.8
        },
        "parent": {
          "youth_choice": 0.35,
          "first_review": 0.85,
          "regular": 0.35
        },
        "continuity": {
          "same": 0.8,
          "team": 0
        },
        "cost": {
          "zero": 0.75,
          "twenty": 0.15,
          "fifty": -0.7
        }
      }
    },
    {
      "id": "rapid_access_parent",
      "label": "Rapid access",
      "prior": 0.23,
      "coefficients": {
        "wait": {
          "one_week": 1.4,
          "two_weeks": 0.45,
          "four_weeks": -1
        },
        "mode": {
          "choice": 0.4,
          "video": 0.35,
          "in_person": 0.1
        },
        "support": {
          "self_guided": 0.05,
          "brief_weekly": 0.7,
          "structured": 0.65
        },
        "parent": {
          "youth_choice": 0.2,
          "first_review": 0.4,
          "regular": 0.2
        },
        "continuity": {
          "same": 0.45,
          "team": 0
        },
        "cost": {
          "zero": 0.8,
          "twenty": 0.1,
          "fifty": -0.65
        }
      }
    },
    {
      "id": "autonomy_supportive_parent",
      "label": "Autonomy supportive",
      "prior": 0.18,
      "coefficients": {
        "wait": {
          "one_week": 0.5,
          "two_weeks": 0.3,
          "four_weeks": -0.4
        },
        "mode": {
          "choice": 0.9,
          "video": 0.15,
          "in_person": 0.15
        },
        "support": {
          "self_guided": 0.35,
          "brief_weekly": 0.6,
          "structured": 0.3
        },
        "parent": {
          "youth_choice": 1.1,
          "first_review": 0.35,
          "regular": -0.5
        },
        "continuity": {
          "same": 0.5,
          "team": 0
        },
        "cost": {
          "zero": 0.75,
          "twenty": 0.15,
          "fifty": -0.7
        }
      }
    }
  ],
  "groupModels": {
    "adolescent": {
      "label": "Young people",
      "outcomeLabel": "Predicted adolescent support",
      "latentClasses": [
        {
          "id": "flexible_autonomy",
          "label": "Flexible autonomy",
          "prior": 0.33,
          "coefficients": {
            "wait": {
              "one_week": 0.55,
              "two_weeks": 0.2,
              "four_weeks": -0.5
            },
            "mode": {
              "choice": 1.25,
              "video": 0.2,
              "in_person": 0.05
            },
            "support": {
              "self_guided": 0.3,
              "brief_weekly": 0.65,
              "structured": 0.15
            },
            "parent": {
              "youth_choice": 1.45,
              "first_review": 0.1,
              "regular": -0.85
            },
            "continuity": {
              "same": 0.55,
              "team": 0
            },
            "cost": {
              "zero": 0.85,
              "twenty": 0.15,
              "fifty": -0.8
            }
          }
        },
        {
          "id": "fast_start",
          "label": "Fast start",
          "prior": 0.24,
          "coefficients": {
            "wait": {
              "one_week": 1.55,
              "two_weeks": 0.55,
              "four_weeks": -1.1
            },
            "mode": {
              "choice": 0.45,
              "video": 0.35,
              "in_person": 0.1
            },
            "support": {
              "self_guided": 0.2,
              "brief_weekly": 0.65,
              "structured": 0.4
            },
            "parent": {
              "youth_choice": 0.5,
              "first_review": 0.2,
              "regular": -0.3
            },
            "continuity": {
              "same": 0.35,
              "team": 0
            },
            "cost": {
              "zero": 0.65,
              "twenty": 0.1,
              "fifty": -0.65
            }
          }
        },
        {
          "id": "guided_continuity",
          "label": "Guided continuity",
          "prior": 0.27,
          "coefficients": {
            "wait": {
              "one_week": 0.4,
              "two_weeks": 0.35,
              "four_weeks": -0.45
            },
            "mode": {
              "choice": 0.35,
              "video": -0.05,
              "in_person": 0.45
            },
            "support": {
              "self_guided": -0.7,
              "brief_weekly": 0.35,
              "structured": 1.35
            },
            "parent": {
              "youth_choice": 0.35,
              "first_review": 0.45,
              "regular": 0.05
            },
            "continuity": {
              "same": 1.2,
              "team": 0
            },
            "cost": {
              "zero": 0.6,
              "twenty": 0.15,
              "fifty": -0.55
            }
          }
        },
        {
          "id": "family_partnership",
          "label": "Family partnership",
          "prior": 0.16,
          "coefficients": {
            "wait": {
              "one_week": 0.45,
              "two_weeks": 0.35,
              "four_weeks": -0.45
            },
            "mode": {
              "choice": 0.25,
              "video": 0,
              "in_person": 0.3
            },
            "support": {
              "self_guided": -0.45,
              "brief_weekly": 0.35,
              "structured": 0.85
            },
            "parent": {
              "youth_choice": -0.55,
              "first_review": 0.8,
              "regular": 1.25
            },
            "continuity": {
              "same": 0.75,
              "team": 0
            },
            "cost": {
              "zero": 0.7,
              "twenty": 0.1,
              "fifty": -0.7
            }
          }
        }
      ],
      "optOutBenchmark": {
        "status": "simulated",
        "classUtilities": [
          2.15,
          2.05,
          2.2,
          2.25
        ],
        "note": "Used only to demonstrate a no-clear-fit state. It is not an estimated clinical threshold."
      }
    },
    "parent": {
      "label": "Parents and carers",
      "outcomeLabel": "Predicted parent/carer endorsement",
      "latentClasses": [
        {
          "id": "guided_reassurance",
          "label": "Guided reassurance",
          "prior": 0.31,
          "coefficients": {
            "wait": {
              "one_week": 0.7,
              "two_weeks": 0.35,
              "four_weeks": -0.6
            },
            "mode": {
              "choice": 0.5,
              "video": 0.1,
              "in_person": 0.35
            },
            "support": {
              "self_guided": -0.7,
              "brief_weekly": 0.45,
              "structured": 1.35
            },
            "parent": {
              "youth_choice": 0.1,
              "first_review": 0.7,
              "regular": 0.95
            },
            "continuity": {
              "same": 1,
              "team": 0
            },
            "cost": {
              "zero": 0.8,
              "twenty": 0.2,
              "fifty": -0.75
            }
          }
        },
        {
          "id": "balanced_partnership",
          "label": "Balanced partnership",
          "prior": 0.28,
          "coefficients": {
            "wait": {
              "one_week": 0.75,
              "two_weeks": 0.4,
              "four_weeks": -0.6
            },
            "mode": {
              "choice": 0.65,
              "video": 0.2,
              "in_person": 0.25
            },
            "support": {
              "self_guided": -0.2,
              "brief_weekly": 0.7,
              "structured": 0.8
            },
            "parent": {
              "youth_choice": 0.35,
              "first_review": 0.85,
              "regular": 0.35
            },
            "continuity": {
              "same": 0.8,
              "team": 0
            },
            "cost": {
              "zero": 0.75,
              "twenty": 0.15,
              "fifty": -0.7
            }
          }
        },
        {
          "id": "rapid_access_parent",
          "label": "Rapid access",
          "prior": 0.23,
          "coefficients": {
            "wait": {
              "one_week": 1.4,
              "two_weeks": 0.45,
              "four_weeks": -1
            },
            "mode": {
              "choice": 0.4,
              "video": 0.35,
              "in_person": 0.1
            },
            "support": {
              "self_guided": 0.05,
              "brief_weekly": 0.7,
              "structured": 0.65
            },
            "parent": {
              "youth_choice": 0.2,
              "first_review": 0.4,
              "regular": 0.2
            },
            "continuity": {
              "same": 0.45,
              "team": 0
            },
            "cost": {
              "zero": 0.8,
              "twenty": 0.1,
              "fifty": -0.65
            }
          }
        },
        {
          "id": "autonomy_supportive_parent",
          "label": "Autonomy supportive",
          "prior": 0.18,
          "coefficients": {
            "wait": {
              "one_week": 0.5,
              "two_weeks": 0.3,
              "four_weeks": -0.4
            },
            "mode": {
              "choice": 0.9,
              "video": 0.15,
              "in_person": 0.15
            },
            "support": {
              "self_guided": 0.35,
              "brief_weekly": 0.6,
              "structured": 0.3
            },
            "parent": {
              "youth_choice": 1.1,
              "first_review": 0.35,
              "regular": -0.5
            },
            "continuity": {
              "same": 0.5,
              "team": 0
            },
            "cost": {
              "zero": 0.75,
              "twenty": 0.15,
              "fifty": -0.7
            }
          }
        }
      ],
      "optOutBenchmark": {
        "status": "simulated",
        "classUtilities": [
          2.3,
          2.25,
          2.2,
          2.15
        ],
        "note": "Synthetic parent/carer no-support benchmark used only to demonstrate separate endorsement predictions."
      }
    }
  },
  "candidateTasks": [
    {
      "id": "a1",
      "a": {
        "wait": "one_week",
        "mode": "video",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "zero"
      },
      "b": {
        "wait": "two_weeks",
        "mode": "in_person",
        "support": "structured",
        "parent": "first_review",
        "continuity": "same",
        "cost": "twenty"
      }
    },
    {
      "id": "a2",
      "a": {
        "wait": "two_weeks",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "same",
        "cost": "twenty"
      },
      "b": {
        "wait": "one_week",
        "mode": "video",
        "support": "self_guided",
        "parent": "regular",
        "continuity": "team",
        "cost": "zero"
      }
    },
    {
      "id": "a3",
      "a": {
        "wait": "four_weeks",
        "mode": "choice",
        "support": "structured",
        "parent": "first_review",
        "continuity": "same",
        "cost": "zero"
      },
      "b": {
        "wait": "one_week",
        "mode": "video",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "twenty"
      }
    },
    {
      "id": "a4",
      "a": {
        "wait": "one_week",
        "mode": "choice",
        "support": "self_guided",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "zero"
      },
      "b": {
        "wait": "two_weeks",
        "mode": "in_person",
        "support": "structured",
        "parent": "regular",
        "continuity": "same",
        "cost": "twenty"
      }
    },
    {
      "id": "a5",
      "a": {
        "wait": "two_weeks",
        "mode": "video",
        "support": "brief_weekly",
        "parent": "first_review",
        "continuity": "same",
        "cost": "zero"
      },
      "b": {
        "wait": "two_weeks",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "twenty"
      }
    },
    {
      "id": "a6",
      "a": {
        "wait": "one_week",
        "mode": "in_person",
        "support": "structured",
        "parent": "regular",
        "continuity": "same",
        "cost": "fifty"
      },
      "b": {
        "wait": "four_weeks",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "zero"
      }
    },
    {
      "id": "a7",
      "a": {
        "wait": "two_weeks",
        "mode": "in_person",
        "support": "self_guided",
        "parent": "youth_choice",
        "continuity": "same",
        "cost": "zero"
      },
      "b": {
        "wait": "one_week",
        "mode": "video",
        "support": "structured",
        "parent": "first_review",
        "continuity": "team",
        "cost": "twenty"
      }
    },
    {
      "id": "a8",
      "a": {
        "wait": "four_weeks",
        "mode": "in_person",
        "support": "structured",
        "parent": "regular",
        "continuity": "same",
        "cost": "zero"
      },
      "b": {
        "wait": "one_week",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "fifty"
      }
    },
    {
      "id": "a9",
      "a": {
        "wait": "one_week",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "first_review",
        "continuity": "same",
        "cost": "twenty"
      },
      "b": {
        "wait": "two_weeks",
        "mode": "video",
        "support": "structured",
        "parent": "regular",
        "continuity": "team",
        "cost": "zero"
      }
    },
    {
      "id": "a10",
      "a": {
        "wait": "two_weeks",
        "mode": "choice",
        "support": "structured",
        "parent": "youth_choice",
        "continuity": "same",
        "cost": "fifty"
      },
      "b": {
        "wait": "one_week",
        "mode": "video",
        "support": "self_guided",
        "parent": "first_review",
        "continuity": "team",
        "cost": "zero"
      }
    },
    {
      "id": "a11",
      "a": {
        "wait": "four_weeks",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "regular",
        "continuity": "same",
        "cost": "twenty"
      },
      "b": {
        "wait": "two_weeks",
        "mode": "in_person",
        "support": "structured",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "zero"
      }
    },
    {
      "id": "a12",
      "a": {
        "wait": "one_week",
        "mode": "in_person",
        "support": "brief_weekly",
        "parent": "first_review",
        "continuity": "team",
        "cost": "zero"
      },
      "b": {
        "wait": "two_weeks",
        "mode": "choice",
        "support": "structured",
        "parent": "youth_choice",
        "continuity": "same",
        "cost": "twenty"
      }
    }
  ],
  "validationTasks": [
    {
      "id": "v1",
      "a": {
        "wait": "one_week",
        "mode": "choice",
        "support": "structured",
        "parent": "first_review",
        "continuity": "team",
        "cost": "twenty"
      },
      "b": {
        "wait": "two_weeks",
        "mode": "in_person",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "same",
        "cost": "zero"
      }
    },
    {
      "id": "v2",
      "a": {
        "wait": "four_weeks",
        "mode": "video",
        "support": "structured",
        "parent": "regular",
        "continuity": "same",
        "cost": "zero"
      },
      "b": {
        "wait": "one_week",
        "mode": "choice",
        "support": "self_guided",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "twenty"
      }
    },
    {
      "id": "v3",
      "a": {
        "wait": "two_weeks",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "regular",
        "continuity": "same",
        "cost": "fifty"
      },
      "b": {
        "wait": "one_week",
        "mode": "video",
        "support": "structured",
        "parent": "first_review",
        "continuity": "team",
        "cost": "zero"
      }
    }
  ],
  "uncertainty": {
    "status": "simulated",
    "coefficientStandardError": 0.14,
    "draws": 400,
    "note": "Simulation-only uncertainty specification. Study 2 would replace this with estimated covariance or bootstrap draws."
  },
  "optOutBenchmark": {
    "status": "simulated",
    "classUtilities": [
      2.15,
      2.05,
      2.2,
      2.25
    ],
    "note": "Used only to demonstrate a no-clear-fit state. It is not an estimated clinical threshold."
  },
  "parentOptOutBenchmark": {
    "status": "simulated",
    "classUtilities": [
      2.3,
      2.25,
      2.2,
      2.15
    ],
    "note": "Synthetic parent/carer no-support benchmark used only to demonstrate separate endorsement predictions."
  },
  "serviceOptions": [
    {
      "id": "flex_guided",
      "name": "Flexible guided start",
      "summary": "Start quickly, choose video or in person, and have a short practitioner check-in each week.",
      "values": {
        "wait": "one_week",
        "mode": "choice",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "same",
        "cost": "zero"
      }
    },
    {
      "id": "clinic_continuity",
      "name": "In-person continuity",
      "summary": "Meet the same practitioner in person for structured sessions, with parent or carer involvement at key points.",
      "values": {
        "wait": "two_weeks",
        "mode": "in_person",
        "support": "structured",
        "parent": "first_review",
        "continuity": "same",
        "cost": "twenty"
      }
    },
    {
      "id": "video_fast",
      "name": "Fast video support",
      "summary": "Start within a week by video, with brief weekly check-ins and flexible parent or carer involvement.",
      "values": {
        "wait": "one_week",
        "mode": "video",
        "support": "brief_weekly",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "zero"
      }
    },
    {
      "id": "family_supported",
      "name": "Family-supported structured care",
      "summary": "Structured practitioner sessions with regular parent or carer involvement and continuity with the same practitioner.",
      "values": {
        "wait": "two_weeks",
        "mode": "in_person",
        "support": "structured",
        "parent": "regular",
        "continuity": "same",
        "cost": "twenty"
      }
    },
    {
      "id": "self_directed",
      "name": "Self-directed online start",
      "summary": "Begin quickly with self-guided activities and choose when to involve a parent or carer, with practitioner help available if needed.",
      "values": {
        "wait": "one_week",
        "mode": "video",
        "support": "self_guided",
        "parent": "youth_choice",
        "continuity": "team",
        "cost": "zero"
      }
    },
    {
      "id": "choice_structured",
      "name": "Flexible structured support",
      "summary": "Choose video or in person for structured sessions with the same practitioner and parent or carer involvement at key points.",
      "values": {
        "wait": "four_weeks",
        "mode": "choice",
        "support": "structured",
        "parent": "first_review",
        "continuity": "same",
        "cost": "fifty"
      }
    }
  ],
  "scenarios": [
    {
      "id": "balanced",
      "label": "Balanced simulated service scenario",
      "version": "SIM-SVC-BAL-2026.12",
      "description": "A broad simulated menu used to demonstrate how TAYA-STEPS ranks only the options included in the active demonstration service menu.",
      "availability": {
        "flex_guided": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "clinic_continuity": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "video_fast": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "family_supported": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "self_directed": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "choice_structured": {
          "available": false,
          "reason": "Excluded from this simulated scenario because the modelled four-week wait and $50 cost combination is not offered in this demonstration set."
        }
      }
    },
    {
      "id": "digital_first",
      "label": "Digital-first simulated scenario",
      "version": "SIM-SVC-DIG-2026.12",
      "description": "A simulated service menu with more limited face-to-face capacity and greater digital availability.",
      "availability": {
        "flex_guided": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "clinic_continuity": {
          "available": false,
          "reason": "Excluded to represent limited face-to-face capacity in this simulated scenario."
        },
        "video_fast": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "family_supported": {
          "available": false,
          "reason": "Excluded to represent limited structured face-to-face capacity in this simulated scenario."
        },
        "self_directed": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "choice_structured": {
          "available": true,
          "reason": "Included as the higher-intensity flexible option in this simulated scenario."
        }
      }
    },
    {
      "id": "continuity_limited",
      "label": "Continuity-limited simulated scenario",
      "version": "SIM-SVC-CON-2026.12",
      "description": "A simulated service menu in which capacity constraints reduce access to options guaranteeing the same practitioner.",
      "availability": {
        "flex_guided": {
          "available": false,
          "reason": "Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario."
        },
        "clinic_continuity": {
          "available": false,
          "reason": "Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario."
        },
        "video_fast": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "family_supported": {
          "available": false,
          "reason": "Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario."
        },
        "self_directed": {
          "available": true,
          "reason": "Included in this simulated service scenario."
        },
        "choice_structured": {
          "available": false,
          "reason": "Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario."
        }
      }
    }
  ]
});
}());
