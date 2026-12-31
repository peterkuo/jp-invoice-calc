'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "jp-invoice-calc",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "G"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "JP",
    "jurisdiction": "JP-National",
    "taxYear": 2026,
    "effectiveFrom": "2023-10-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "国税庁",
    "officialUrl": "https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2795.htm",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Tokyo",
    "sources": [
      "NTA Tax Answer No. 2795 (10.21% up to ¥1,000,000; 20.42% on excess; floor < ¥1)",
      "NTA Tax Answer No. 2792 (withholding scope & net-contract reverse formula)",
      "NTA Tax Answer No. 6929 (tax-inclusive default vs separated tax-excluded base)",
      "NTA Qualified Invoice Q&A Q57 (once per tax rate per invoice; floor/half-up/ceil)",
      "NTA Tax Answer No. 6498 (Qualified Invoice T+13 registration number format)"
    ],
    "exclusions": [
      "Excludes corporate payees, non-residents, employment salary tables, and annual Consumption Tax return filings (2割特例/3割特例)",
      "Single-rate single-item simple invoice only; does not handle mixed 8%/10% line items on one sheet"
    ],
    "assumptions": [
      "MAX_YEN cap at 999,999,999,999 JPY (12 digits); nearest-prefer-above tie-breaker for unachievable integer reverse targets",
      "Default UI sets whBasis=base assuming separate consumption tax line on invoice; T-number check is advisory format-only",
      "Hiding T-number in 0% exempt mode is a product convention assuming an exempt supplier"
    ]
  },
  "ruleSets": [
    {
      "id": "jp-2023-2026",
      "from": "2023-10-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "jp2026"
    }
  ],
  "format": {
    "currency": "JPY",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "FLOOR"
  },
  "inputs": [
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "base",
        "gross",
        "net"
      ],
      "default": "base",
      "privacy": "public",
      "required": true
    },
    {
      "id": "amount",
      "type": "money",
      "min": "0",
      "max": "999999999999",
      "default": "100000",
      "privacy": "public",
      "required": true
    },
    {
      "id": "taxRate",
      "type": "enum",
      "options": [
        "0",
        "8",
        "10"
      ],
      "default": "10",
      "privacy": "public",
      "required": true
    },
    {
      "id": "rounding",
      "type": "enum",
      "options": [
        "floor",
        "round",
        "ceil"
      ],
      "default": "floor",
      "privacy": "public",
      "required": true
    },
    {
      "id": "withholding",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "whBasis",
      "type": "enum",
      "options": [
        "base",
        "gross"
      ],
      "default": "base",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "yen-50k",
      "kind": "synthetic",
      "values": {
        "mode": "base",
        "amount": "50000",
        "taxRate": "10",
        "rounding": "floor",
        "withholding": true,
        "whBasis": "base"
      }
    },
    {
      "id": "yen-100k",
      "kind": "synthetic",
      "values": {
        "mode": "base",
        "amount": "100000",
        "taxRate": "10",
        "rounding": "floor",
        "withholding": true,
        "whBasis": "base"
      }
    },
    {
      "id": "yen-1.2m",
      "kind": "synthetic",
      "values": {
        "mode": "base",
        "amount": "1200000",
        "taxRate": "10",
        "rounding": "floor",
        "withholding": true,
        "whBasis": "base"
      }
    }
  ],
  "params": {
    "jp2026": {
      "taxRates": {
        "0": {
          "pct": "0"
        },
        "8": {
          "pct": "8"
        },
        "10": {
          "pct": "10"
        }
      },
      "whTiers": [
        {
          "upTo": "1000000",
          "rateNum": "1021"
        },
        {
          "upTo": null,
          "rateNum": "2042"
        }
      ],
      "maxYen": "999999999999"
    }
  },
  "nodes": [
    {
      "id": "isModeBase",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "base"
        }
      ]
    },
    {
      "id": "isModeGross",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "gross"
        }
      ]
    },
    {
      "id": "isModeNet",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "net"
        }
      ]
    },
    {
      "id": "taxPct",
      "op": "lookup.exact",
      "args": [
        "$p.taxRates",
        "$in.taxRate"
      ],
      "field": "pct"
    },
    {
      "id": "hasTax",
      "op": "logic.gt",
      "args": [
        "$n.taxPct",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isRoundFloor",
      "op": "logic.eq",
      "args": [
        "$in.rounding",
        {
          "literal": "floor"
        }
      ]
    },
    {
      "id": "isRoundHalfUp",
      "op": "logic.eq",
      "args": [
        "$in.rounding",
        {
          "literal": "round"
        }
      ]
    },
    {
      "id": "isRoundCeil",
      "op": "logic.eq",
      "args": [
        "$in.rounding",
        {
          "literal": "ceil"
        }
      ]
    },
    {
      "id": "isWhBasisGross",
      "op": "logic.eq",
      "args": [
        "$in.whBasis",
        {
          "literal": "gross"
        }
      ]
    },
    {
      "id": "useGrossWh",
      "op": "logic.and",
      "args": [
        "$n.isWhBasisGross",
        "$n.hasTax"
      ]
    },
    {
      "id": "notWithholding",
      "op": "logic.not",
      "args": [
        "$in.withholding"
      ]
    },
    {
      "id": "notGrossWh",
      "op": "logic.not",
      "args": [
        "$n.useGrossWh"
      ]
    },
    {
      "id": "maxBaseConst",
      "op": "const",
      "value": {
        "int": "999999999999"
      }
    },
    {
      "id": "highNetTarget",
      "op": "math.sub",
      "args": [
        "$in.amount",
        {
          "int": "102100"
        }
      ]
    },
    {
      "id": "mxTF",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxBaseConst",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "mxTR",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxBaseConst",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mxTC",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxBaseConst",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "mxTTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.mxTF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mxTTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.mxTR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mxTTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.mxTC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mxTTax",
      "op": "agg.sum",
      "args": [
        "$n.mxTTaxMF",
        "$n.mxTTaxMR",
        "$n.mxTTaxMC"
      ]
    },
    {
      "id": "mxGross",
      "op": "math.add",
      "args": [
        "$n.maxBaseConst",
        "$n.mxTTax"
      ]
    },
    {
      "id": "mxWhSubj",
      "op": "logic.if",
      "args": [
        "$n.useGrossWh",
        "$n.mxGross",
        "$n.maxBaseConst"
      ]
    },
    {
      "id": "mxWhProg",
      "op": "tier.progressive",
      "args": [
        "$n.mxWhSubj",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "mxT1Subj",
      "op": "math.min",
      "args": [
        "$n.mxWhSubj",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "mxT1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.mxT1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "mxWh",
      "op": "logic.if",
      "args": [
        "$in.withholding",
        "$n.mxWhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mxT1",
      "op": "logic.if",
      "args": [
        "$in.withholding",
        "$n.mxT1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mxNet",
      "op": "math.sub",
      "args": [
        "$n.mxGross",
        "$n.mxWh"
      ]
    },
    {
      "id": "activeHardMax",
      "op": "logic.if",
      "args": [
        "$n.isModeNet",
        "$n.mxNet",
        {
          "int": "999999999999"
        }
      ]
    },
    {
      "id": "checkedAmount",
      "op": "round.clamp",
      "args": [
        "$in.amount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$n.activeHardMax",
      "errorField": "amount"
    },
    {
      "id": "isAmtPos",
      "op": "logic.gt",
      "args": [
        "$n.checkedAmount",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bBaseTF",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "bBaseTR",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bBaseTC",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "bBaseTTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.bBaseTF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bBaseTTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.bBaseTR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bBaseTTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.bBaseTC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bBaseTTax",
      "op": "agg.sum",
      "args": [
        "$n.bBaseTTaxMF",
        "$n.bBaseTTaxMR",
        "$n.bBaseTTaxMC"
      ]
    },
    {
      "id": "bBaseGross",
      "op": "math.add",
      "args": [
        "$n.checkedAmount",
        "$n.bBaseTTax"
      ]
    },
    {
      "id": "bBaseWhSubj",
      "op": "logic.if",
      "args": [
        "$n.useGrossWh",
        "$n.bBaseGross",
        "$n.checkedAmount"
      ]
    },
    {
      "id": "bBaseWhProg",
      "op": "tier.progressive",
      "args": [
        "$n.bBaseWhSubj",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "bBaseT1Subj",
      "op": "math.min",
      "args": [
        "$n.bBaseWhSubj",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "bBaseT1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.bBaseT1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "bBaseWh",
      "op": "logic.if",
      "args": [
        "$in.withholding",
        "$n.bBaseWhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bBaseT1",
      "op": "logic.if",
      "args": [
        "$in.withholding",
        "$n.bBaseT1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bBaseNet",
      "op": "math.sub",
      "args": [
        "$n.bBaseGross",
        "$n.bBaseWh"
      ]
    },
    {
      "id": "gsBaseF",
      "op": "solve.monotoneLinear",
      "args": [
        "$in.amount"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "gsBaseR",
      "op": "solve.monotoneLinear",
      "args": [
        "$in.amount"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "HALF_UP"
        }
      ]
    },
    {
      "id": "gsBaseC",
      "op": "solve.monotoneLinear",
      "args": [
        "$in.amount"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "CEIL"
        }
      ]
    },
    {
      "id": "gsBaseMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.gsBaseF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gsBaseMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.gsBaseR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gsBaseMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.gsBaseC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gsBase",
      "op": "agg.sum",
      "args": [
        "$n.gsBaseMF",
        "$n.gsBaseMR",
        "$n.gsBaseMC"
      ]
    },
    {
      "id": "bGrossTF",
      "op": "math.mulDivRound",
      "args": [
        "$n.gsBase",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "bGrossTR",
      "op": "math.mulDivRound",
      "args": [
        "$n.gsBase",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bGrossTC",
      "op": "math.mulDivRound",
      "args": [
        "$n.gsBase",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "bGrossTTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.bGrossTF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bGrossTTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.bGrossTR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bGrossTTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.bGrossTC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bGrossTTax",
      "op": "agg.sum",
      "args": [
        "$n.bGrossTTaxMF",
        "$n.bGrossTTaxMR",
        "$n.bGrossTTaxMC"
      ]
    },
    {
      "id": "bGrossGross",
      "op": "math.add",
      "args": [
        "$n.gsBase",
        "$n.bGrossTTax"
      ]
    },
    {
      "id": "bGrossWhSubj",
      "op": "logic.if",
      "args": [
        "$n.useGrossWh",
        "$n.bGrossGross",
        "$n.gsBase"
      ]
    },
    {
      "id": "bGrossWhProg",
      "op": "tier.progressive",
      "args": [
        "$n.bGrossWhSubj",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "bGrossT1Subj",
      "op": "math.min",
      "args": [
        "$n.bGrossWhSubj",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "bGrossT1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.bGrossT1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "bGrossWh",
      "op": "logic.if",
      "args": [
        "$in.withholding",
        "$n.bGrossWhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bGrossT1",
      "op": "logic.if",
      "args": [
        "$in.withholding",
        "$n.bGrossT1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bGrossNet",
      "op": "math.sub",
      "args": [
        "$n.bGrossGross",
        "$n.bGrossWh"
      ]
    },
    {
      "id": "nbLowF",
      "op": "solve.monotoneLinear",
      "args": [
        "$in.amount"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "1000000"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "FLOOR"
        },
        {
          "num": {
            "int": "1021"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "nbHighF",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.highNetTarget"
      ],
      "domainMin": {
        "int": "1000001"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "FLOOR"
        },
        {
          "num": {
            "int": "2042"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "nbLowR",
      "op": "solve.monotoneLinear",
      "args": [
        "$in.amount"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "1000000"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "HALF_UP"
        },
        {
          "num": {
            "int": "1021"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "nbHighR",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.highNetTarget"
      ],
      "domainMin": {
        "int": "1000001"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "HALF_UP"
        },
        {
          "num": {
            "int": "2042"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "nbLowC",
      "op": "solve.monotoneLinear",
      "args": [
        "$in.amount"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "1000000"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "CEIL"
        },
        {
          "num": {
            "int": "1021"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "nbHighC",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.highNetTarget"
      ],
      "domainMin": {
        "int": "1000001"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "CEIL"
        },
        {
          "num": {
            "int": "2042"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "nbLowMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.nbLowF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbLowMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.nbLowR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbLowMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.nbLowC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbLow",
      "op": "agg.sum",
      "args": [
        "$n.nbLowMF",
        "$n.nbLowMR",
        "$n.nbLowMC"
      ]
    },
    {
      "id": "nbHighMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.nbHighF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbHighMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.nbHighR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbHighMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.nbHighC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbHigh",
      "op": "agg.sum",
      "args": [
        "$n.nbHighMF",
        "$n.nbHighMR",
        "$n.nbHighMC"
      ]
    },
    {
      "id": "nbLTF",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbLow",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "nbLTR",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbLow",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nbLTC",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbLow",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "nbLTTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.nbLTF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbLTTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.nbLTR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbLTTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.nbLTC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbLTTax",
      "op": "agg.sum",
      "args": [
        "$n.nbLTTaxMF",
        "$n.nbLTTaxMR",
        "$n.nbLTTaxMC"
      ]
    },
    {
      "id": "nbLGross",
      "op": "math.add",
      "args": [
        "$n.nbLow",
        "$n.nbLTTax"
      ]
    },
    {
      "id": "nbLWhProg",
      "op": "tier.progressive",
      "args": [
        "$n.nbLow",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "nbLT1Subj",
      "op": "math.min",
      "args": [
        "$n.nbLow",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "nbLT1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbLT1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "nbLNet",
      "op": "math.sub",
      "args": [
        "$n.nbLGross",
        "$n.nbLWhProg"
      ]
    },
    {
      "id": "nbHTF",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbHigh",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "nbHTR",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbHigh",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nbHTC",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbHigh",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "nbHTTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.nbHTF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbHTTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.nbHTR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbHTTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.nbHTC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbHTTax",
      "op": "agg.sum",
      "args": [
        "$n.nbHTTaxMF",
        "$n.nbHTTaxMR",
        "$n.nbHTTaxMC"
      ]
    },
    {
      "id": "nbHGross",
      "op": "math.add",
      "args": [
        "$n.nbHigh",
        "$n.nbHTTax"
      ]
    },
    {
      "id": "nbHWhProg",
      "op": "tier.progressive",
      "args": [
        "$n.nbHigh",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "nbHT1Subj",
      "op": "math.min",
      "args": [
        "$n.nbHigh",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "nbHT1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.nbHT1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "nbHNet",
      "op": "math.sub",
      "args": [
        "$n.nbHGross",
        "$n.nbHWhProg"
      ]
    },
    {
      "id": "nbPickS0D",
      "op": "math.sub",
      "args": [
        "$n.nbLNet",
        "$in.amount"
      ]
    },
    {
      "id": "nbPickS0Pos",
      "op": "math.mul",
      "args": [
        "$n.nbPickS0D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "nbPickS0Neg",
      "op": "math.mul",
      "args": [
        "$n.nbPickS0D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "nbPickS0NegB",
      "op": "math.add",
      "args": [
        "$n.nbPickS0Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "nbPickS0Key",
      "op": "math.max",
      "args": [
        "$n.nbPickS0Pos",
        "$n.nbPickS0NegB"
      ]
    },
    {
      "id": "nbPickS0Pack",
      "op": "math.add",
      "args": [
        "$n.nbPickS0Key",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPickS1D",
      "op": "math.sub",
      "args": [
        "$n.nbHNet",
        "$in.amount"
      ]
    },
    {
      "id": "nbPickS1Pos",
      "op": "math.mul",
      "args": [
        "$n.nbPickS1D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "nbPickS1Neg",
      "op": "math.mul",
      "args": [
        "$n.nbPickS1D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "nbPickS1NegB",
      "op": "math.add",
      "args": [
        "$n.nbPickS1Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "nbPickS1Key",
      "op": "math.max",
      "args": [
        "$n.nbPickS1Pos",
        "$n.nbPickS1NegB"
      ]
    },
    {
      "id": "nbPickS1Pack",
      "op": "math.add",
      "args": [
        "$n.nbPickS1Key",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "nbPickMin",
      "op": "agg.min",
      "args": [
        "$n.nbPickS0Pack",
        "$n.nbPickS1Pack"
      ]
    },
    {
      "id": "nbPickH0",
      "op": "logic.eq",
      "args": [
        "$n.nbPickS0Pack",
        "$n.nbPickMin"
      ]
    },
    {
      "id": "nbPickH1",
      "op": "logic.eq",
      "args": [
        "$n.nbPickS1Pack",
        "$n.nbPickMin"
      ]
    },
    {
      "id": "nbPick_base_0",
      "op": "logic.if",
      "args": [
        "$n.nbPickH0",
        "$n.nbLow",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_base_1",
      "op": "logic.if",
      "args": [
        "$n.nbPickH1",
        "$n.nbHigh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_base",
      "op": "agg.sum",
      "args": [
        "$n.nbPick_base_0",
        "$n.nbPick_base_1"
      ]
    },
    {
      "id": "nbPick_tax_0",
      "op": "logic.if",
      "args": [
        "$n.nbPickH0",
        "$n.nbLTTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_tax_1",
      "op": "logic.if",
      "args": [
        "$n.nbPickH1",
        "$n.nbHTTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_tax",
      "op": "agg.sum",
      "args": [
        "$n.nbPick_tax_0",
        "$n.nbPick_tax_1"
      ]
    },
    {
      "id": "nbPick_gross_0",
      "op": "logic.if",
      "args": [
        "$n.nbPickH0",
        "$n.nbLGross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_gross_1",
      "op": "logic.if",
      "args": [
        "$n.nbPickH1",
        "$n.nbHGross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_gross",
      "op": "agg.sum",
      "args": [
        "$n.nbPick_gross_0",
        "$n.nbPick_gross_1"
      ]
    },
    {
      "id": "nbPick_whSubj_0",
      "op": "logic.if",
      "args": [
        "$n.nbPickH0",
        "$n.nbLow",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_whSubj_1",
      "op": "logic.if",
      "args": [
        "$n.nbPickH1",
        "$n.nbHigh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_whSubj",
      "op": "agg.sum",
      "args": [
        "$n.nbPick_whSubj_0",
        "$n.nbPick_whSubj_1"
      ]
    },
    {
      "id": "nbPick_wh_0",
      "op": "logic.if",
      "args": [
        "$n.nbPickH0",
        "$n.nbLWhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_wh_1",
      "op": "logic.if",
      "args": [
        "$n.nbPickH1",
        "$n.nbHWhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_wh",
      "op": "agg.sum",
      "args": [
        "$n.nbPick_wh_0",
        "$n.nbPick_wh_1"
      ]
    },
    {
      "id": "nbPick_tier1_0",
      "op": "logic.if",
      "args": [
        "$n.nbPickH0",
        "$n.nbLT1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_tier1_1",
      "op": "logic.if",
      "args": [
        "$n.nbPickH1",
        "$n.nbHT1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_tier1",
      "op": "agg.sum",
      "args": [
        "$n.nbPick_tier1_0",
        "$n.nbPick_tier1_1"
      ]
    },
    {
      "id": "nbPick_net_0",
      "op": "logic.if",
      "args": [
        "$n.nbPickH0",
        "$n.nbLNet",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_net_1",
      "op": "logic.if",
      "args": [
        "$n.nbPickH1",
        "$n.nbHNet",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nbPick_net",
      "op": "agg.sum",
      "args": [
        "$n.nbPick_net_0",
        "$n.nbPick_net_1"
      ]
    },
    {
      "id": "ngLow",
      "op": "solve.monotoneLinear",
      "args": [
        "$in.amount"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "1000000"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": {
            "int": "1021"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "ngHigh",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.highNetTarget"
      ],
      "domainMin": {
        "int": "1000001"
      },
      "domainMax": {
        "int": "1100000000000"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": {
            "int": "2042"
          },
          "den": {
            "int": "10000"
          },
          "sign": "-",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "ngUseHigh",
      "op": "logic.gt",
      "args": [
        "$in.amount",
        {
          "int": "897900"
        }
      ]
    },
    {
      "id": "ngStar",
      "op": "logic.if",
      "args": [
        "$n.ngUseHigh",
        "$n.ngHigh",
        "$n.ngLow"
      ]
    },
    {
      "id": "ngB0F",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.ngStar"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "FLOOR"
        }
      ]
    },
    {
      "id": "ngB0R",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.ngStar"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "HALF_UP"
        }
      ]
    },
    {
      "id": "ngB0C",
      "op": "solve.monotoneLinear",
      "args": [
        "$n.ngStar"
      ],
      "domainMin": {
        "int": "0"
      },
      "domainMax": {
        "int": "999999999999"
      },
      "unit": 1,
      "targetMode": "nearest-prefer-above",
      "maxIterations": 64,
      "terms": [
        {
          "num": "$n.taxPct",
          "den": {
            "int": "100"
          },
          "sign": "+",
          "rounding": "CEIL"
        }
      ]
    },
    {
      "id": "ngB0MF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngB0F",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngB0MR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngB0R",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngB0MC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngB0C",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngB0",
      "op": "agg.sum",
      "args": [
        "$n.ngB0MF",
        "$n.ngB0MR",
        "$n.ngB0MC"
      ]
    },
    {
      "id": "ngC0Raw",
      "op": "math.sub",
      "args": [
        "$n.ngB0",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "ngC0Base",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.ngC0Raw"
      ]
    },
    {
      "id": "ngE0TF",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC0Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE0TR",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC0Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ngE0TC",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC0Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "ngE0TTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngE0TF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE0TTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngE0TR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE0TTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngE0TC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE0TTax",
      "op": "agg.sum",
      "args": [
        "$n.ngE0TTaxMF",
        "$n.ngE0TTaxMR",
        "$n.ngE0TTaxMC"
      ]
    },
    {
      "id": "ngE0Gross",
      "op": "math.add",
      "args": [
        "$n.ngC0Base",
        "$n.ngE0TTax"
      ]
    },
    {
      "id": "ngE0WhProg",
      "op": "tier.progressive",
      "args": [
        "$n.ngE0Gross",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "ngE0T1Subj",
      "op": "math.min",
      "args": [
        "$n.ngE0Gross",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "ngE0T1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngE0T1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE0Net",
      "op": "math.sub",
      "args": [
        "$n.ngE0Gross",
        "$n.ngE0WhProg"
      ]
    },
    {
      "id": "ngC1Raw",
      "op": "math.sub",
      "args": [
        "$n.ngB0",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "ngC1Base",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.ngC1Raw"
      ]
    },
    {
      "id": "ngE1TF",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC1Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE1TR",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC1Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ngE1TC",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC1Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "ngE1TTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngE1TF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE1TTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngE1TR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE1TTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngE1TC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE1TTax",
      "op": "agg.sum",
      "args": [
        "$n.ngE1TTaxMF",
        "$n.ngE1TTaxMR",
        "$n.ngE1TTaxMC"
      ]
    },
    {
      "id": "ngE1Gross",
      "op": "math.add",
      "args": [
        "$n.ngC1Base",
        "$n.ngE1TTax"
      ]
    },
    {
      "id": "ngE1WhProg",
      "op": "tier.progressive",
      "args": [
        "$n.ngE1Gross",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "ngE1T1Subj",
      "op": "math.min",
      "args": [
        "$n.ngE1Gross",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "ngE1T1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngE1T1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE1Net",
      "op": "math.sub",
      "args": [
        "$n.ngE1Gross",
        "$n.ngE1WhProg"
      ]
    },
    {
      "id": "ngC2Raw",
      "op": "math.sub",
      "args": [
        "$n.ngB0",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "ngC2Base",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.ngC2Raw"
      ]
    },
    {
      "id": "ngE2TF",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC2Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE2TR",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC2Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ngE2TC",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC2Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "ngE2TTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngE2TF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE2TTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngE2TR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE2TTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngE2TC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE2TTax",
      "op": "agg.sum",
      "args": [
        "$n.ngE2TTaxMF",
        "$n.ngE2TTaxMR",
        "$n.ngE2TTaxMC"
      ]
    },
    {
      "id": "ngE2Gross",
      "op": "math.add",
      "args": [
        "$n.ngC2Base",
        "$n.ngE2TTax"
      ]
    },
    {
      "id": "ngE2WhProg",
      "op": "tier.progressive",
      "args": [
        "$n.ngE2Gross",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "ngE2T1Subj",
      "op": "math.min",
      "args": [
        "$n.ngE2Gross",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "ngE2T1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngE2T1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE2Net",
      "op": "math.sub",
      "args": [
        "$n.ngE2Gross",
        "$n.ngE2WhProg"
      ]
    },
    {
      "id": "ngC3Base",
      "op": "math.min",
      "args": [
        {
          "int": "999999999999"
        },
        "$n.ngB0"
      ]
    },
    {
      "id": "ngE3TF",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC3Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE3TR",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC3Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ngE3TC",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC3Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "ngE3TTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngE3TF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE3TTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngE3TR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE3TTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngE3TC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE3TTax",
      "op": "agg.sum",
      "args": [
        "$n.ngE3TTaxMF",
        "$n.ngE3TTaxMR",
        "$n.ngE3TTaxMC"
      ]
    },
    {
      "id": "ngE3Gross",
      "op": "math.add",
      "args": [
        "$n.ngC3Base",
        "$n.ngE3TTax"
      ]
    },
    {
      "id": "ngE3WhProg",
      "op": "tier.progressive",
      "args": [
        "$n.ngE3Gross",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "ngE3T1Subj",
      "op": "math.min",
      "args": [
        "$n.ngE3Gross",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "ngE3T1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngE3T1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE3Net",
      "op": "math.sub",
      "args": [
        "$n.ngE3Gross",
        "$n.ngE3WhProg"
      ]
    },
    {
      "id": "ngC4Raw",
      "op": "math.add",
      "args": [
        "$n.ngB0",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "ngC4Base",
      "op": "math.min",
      "args": [
        {
          "int": "999999999999"
        },
        "$n.ngC4Raw"
      ]
    },
    {
      "id": "ngE4TF",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC4Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE4TR",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC4Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ngE4TC",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC4Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "ngE4TTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngE4TF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE4TTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngE4TR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE4TTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngE4TC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE4TTax",
      "op": "agg.sum",
      "args": [
        "$n.ngE4TTaxMF",
        "$n.ngE4TTaxMR",
        "$n.ngE4TTaxMC"
      ]
    },
    {
      "id": "ngE4Gross",
      "op": "math.add",
      "args": [
        "$n.ngC4Base",
        "$n.ngE4TTax"
      ]
    },
    {
      "id": "ngE4WhProg",
      "op": "tier.progressive",
      "args": [
        "$n.ngE4Gross",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "ngE4T1Subj",
      "op": "math.min",
      "args": [
        "$n.ngE4Gross",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "ngE4T1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngE4T1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE4Net",
      "op": "math.sub",
      "args": [
        "$n.ngE4Gross",
        "$n.ngE4WhProg"
      ]
    },
    {
      "id": "ngC5Raw",
      "op": "math.add",
      "args": [
        "$n.ngB0",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "ngC5Base",
      "op": "math.min",
      "args": [
        {
          "int": "999999999999"
        },
        "$n.ngC5Raw"
      ]
    },
    {
      "id": "ngE5TF",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC5Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE5TR",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC5Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ngE5TC",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC5Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "ngE5TTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngE5TF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE5TTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngE5TR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE5TTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngE5TC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE5TTax",
      "op": "agg.sum",
      "args": [
        "$n.ngE5TTaxMF",
        "$n.ngE5TTaxMR",
        "$n.ngE5TTaxMC"
      ]
    },
    {
      "id": "ngE5Gross",
      "op": "math.add",
      "args": [
        "$n.ngC5Base",
        "$n.ngE5TTax"
      ]
    },
    {
      "id": "ngE5WhProg",
      "op": "tier.progressive",
      "args": [
        "$n.ngE5Gross",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "ngE5T1Subj",
      "op": "math.min",
      "args": [
        "$n.ngE5Gross",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "ngE5T1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngE5T1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE5Net",
      "op": "math.sub",
      "args": [
        "$n.ngE5Gross",
        "$n.ngE5WhProg"
      ]
    },
    {
      "id": "ngC6Raw",
      "op": "math.add",
      "args": [
        "$n.ngB0",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "ngC6Base",
      "op": "math.min",
      "args": [
        {
          "int": "999999999999"
        },
        "$n.ngC6Raw"
      ]
    },
    {
      "id": "ngE6TF",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC6Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE6TR",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC6Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ngE6TC",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngC6Base",
        "$n.taxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "ngE6TTaxMF",
      "op": "logic.if",
      "args": [
        "$n.isRoundFloor",
        "$n.ngE6TF",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE6TTaxMR",
      "op": "logic.if",
      "args": [
        "$n.isRoundHalfUp",
        "$n.ngE6TR",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE6TTaxMC",
      "op": "logic.if",
      "args": [
        "$n.isRoundCeil",
        "$n.ngE6TC",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngE6TTax",
      "op": "agg.sum",
      "args": [
        "$n.ngE6TTaxMF",
        "$n.ngE6TTaxMR",
        "$n.ngE6TTaxMC"
      ]
    },
    {
      "id": "ngE6Gross",
      "op": "math.add",
      "args": [
        "$n.ngC6Base",
        "$n.ngE6TTax"
      ]
    },
    {
      "id": "ngE6WhProg",
      "op": "tier.progressive",
      "args": [
        "$n.ngE6Gross",
        "$p.whTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "FLOOR"
    },
    {
      "id": "ngE6T1Subj",
      "op": "math.min",
      "args": [
        "$n.ngE6Gross",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "ngE6T1Raw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ngE6T1Subj",
        {
          "int": "1021"
        },
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ngE6Net",
      "op": "math.sub",
      "args": [
        "$n.ngE6Gross",
        "$n.ngE6WhProg"
      ]
    },
    {
      "id": "ngPickS0D",
      "op": "math.sub",
      "args": [
        "$n.ngE0Net",
        "$in.amount"
      ]
    },
    {
      "id": "ngPickS0Pos",
      "op": "math.mul",
      "args": [
        "$n.ngPickS0D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "ngPickS0Neg",
      "op": "math.mul",
      "args": [
        "$n.ngPickS0D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "ngPickS0NegB",
      "op": "math.add",
      "args": [
        "$n.ngPickS0Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "ngPickS0Key",
      "op": "math.max",
      "args": [
        "$n.ngPickS0Pos",
        "$n.ngPickS0NegB"
      ]
    },
    {
      "id": "ngPickS0Pack",
      "op": "math.add",
      "args": [
        "$n.ngPickS0Key",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPickS1D",
      "op": "math.sub",
      "args": [
        "$n.ngE1Net",
        "$in.amount"
      ]
    },
    {
      "id": "ngPickS1Pos",
      "op": "math.mul",
      "args": [
        "$n.ngPickS1D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "ngPickS1Neg",
      "op": "math.mul",
      "args": [
        "$n.ngPickS1D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "ngPickS1NegB",
      "op": "math.add",
      "args": [
        "$n.ngPickS1Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "ngPickS1Key",
      "op": "math.max",
      "args": [
        "$n.ngPickS1Pos",
        "$n.ngPickS1NegB"
      ]
    },
    {
      "id": "ngPickS1Pack",
      "op": "math.add",
      "args": [
        "$n.ngPickS1Key",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "ngPickS2D",
      "op": "math.sub",
      "args": [
        "$n.ngE2Net",
        "$in.amount"
      ]
    },
    {
      "id": "ngPickS2Pos",
      "op": "math.mul",
      "args": [
        "$n.ngPickS2D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "ngPickS2Neg",
      "op": "math.mul",
      "args": [
        "$n.ngPickS2D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "ngPickS2NegB",
      "op": "math.add",
      "args": [
        "$n.ngPickS2Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "ngPickS2Key",
      "op": "math.max",
      "args": [
        "$n.ngPickS2Pos",
        "$n.ngPickS2NegB"
      ]
    },
    {
      "id": "ngPickS2Pack",
      "op": "math.add",
      "args": [
        "$n.ngPickS2Key",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "ngPickS3D",
      "op": "math.sub",
      "args": [
        "$n.ngE3Net",
        "$in.amount"
      ]
    },
    {
      "id": "ngPickS3Pos",
      "op": "math.mul",
      "args": [
        "$n.ngPickS3D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "ngPickS3Neg",
      "op": "math.mul",
      "args": [
        "$n.ngPickS3D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "ngPickS3NegB",
      "op": "math.add",
      "args": [
        "$n.ngPickS3Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "ngPickS3Key",
      "op": "math.max",
      "args": [
        "$n.ngPickS3Pos",
        "$n.ngPickS3NegB"
      ]
    },
    {
      "id": "ngPickS3Pack",
      "op": "math.add",
      "args": [
        "$n.ngPickS3Key",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "ngPickS4D",
      "op": "math.sub",
      "args": [
        "$n.ngE4Net",
        "$in.amount"
      ]
    },
    {
      "id": "ngPickS4Pos",
      "op": "math.mul",
      "args": [
        "$n.ngPickS4D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "ngPickS4Neg",
      "op": "math.mul",
      "args": [
        "$n.ngPickS4D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "ngPickS4NegB",
      "op": "math.add",
      "args": [
        "$n.ngPickS4Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "ngPickS4Key",
      "op": "math.max",
      "args": [
        "$n.ngPickS4Pos",
        "$n.ngPickS4NegB"
      ]
    },
    {
      "id": "ngPickS4Pack",
      "op": "math.add",
      "args": [
        "$n.ngPickS4Key",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "ngPickS5D",
      "op": "math.sub",
      "args": [
        "$n.ngE5Net",
        "$in.amount"
      ]
    },
    {
      "id": "ngPickS5Pos",
      "op": "math.mul",
      "args": [
        "$n.ngPickS5D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "ngPickS5Neg",
      "op": "math.mul",
      "args": [
        "$n.ngPickS5D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "ngPickS5NegB",
      "op": "math.add",
      "args": [
        "$n.ngPickS5Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "ngPickS5Key",
      "op": "math.max",
      "args": [
        "$n.ngPickS5Pos",
        "$n.ngPickS5NegB"
      ]
    },
    {
      "id": "ngPickS5Pack",
      "op": "math.add",
      "args": [
        "$n.ngPickS5Key",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "ngPickS6D",
      "op": "math.sub",
      "args": [
        "$n.ngE6Net",
        "$in.amount"
      ]
    },
    {
      "id": "ngPickS6Pos",
      "op": "math.mul",
      "args": [
        "$n.ngPickS6D",
        {
          "int": "32"
        }
      ]
    },
    {
      "id": "ngPickS6Neg",
      "op": "math.mul",
      "args": [
        "$n.ngPickS6D",
        {
          "int": "-32"
        }
      ]
    },
    {
      "id": "ngPickS6NegB",
      "op": "math.add",
      "args": [
        "$n.ngPickS6Neg",
        {
          "int": "16"
        }
      ]
    },
    {
      "id": "ngPickS6Key",
      "op": "math.max",
      "args": [
        "$n.ngPickS6Pos",
        "$n.ngPickS6NegB"
      ]
    },
    {
      "id": "ngPickS6Pack",
      "op": "math.add",
      "args": [
        "$n.ngPickS6Key",
        {
          "int": "6"
        }
      ]
    },
    {
      "id": "ngPickMin",
      "op": "agg.min",
      "args": [
        "$n.ngPickS0Pack",
        "$n.ngPickS1Pack",
        "$n.ngPickS2Pack",
        "$n.ngPickS3Pack",
        "$n.ngPickS4Pack",
        "$n.ngPickS5Pack",
        "$n.ngPickS6Pack"
      ]
    },
    {
      "id": "ngPickH0",
      "op": "logic.eq",
      "args": [
        "$n.ngPickS0Pack",
        "$n.ngPickMin"
      ]
    },
    {
      "id": "ngPickH1",
      "op": "logic.eq",
      "args": [
        "$n.ngPickS1Pack",
        "$n.ngPickMin"
      ]
    },
    {
      "id": "ngPickH2",
      "op": "logic.eq",
      "args": [
        "$n.ngPickS2Pack",
        "$n.ngPickMin"
      ]
    },
    {
      "id": "ngPickH3",
      "op": "logic.eq",
      "args": [
        "$n.ngPickS3Pack",
        "$n.ngPickMin"
      ]
    },
    {
      "id": "ngPickH4",
      "op": "logic.eq",
      "args": [
        "$n.ngPickS4Pack",
        "$n.ngPickMin"
      ]
    },
    {
      "id": "ngPickH5",
      "op": "logic.eq",
      "args": [
        "$n.ngPickS5Pack",
        "$n.ngPickMin"
      ]
    },
    {
      "id": "ngPickH6",
      "op": "logic.eq",
      "args": [
        "$n.ngPickS6Pack",
        "$n.ngPickMin"
      ]
    },
    {
      "id": "ngPick_base_0",
      "op": "logic.if",
      "args": [
        "$n.ngPickH0",
        "$n.ngC0Base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_base_1",
      "op": "logic.if",
      "args": [
        "$n.ngPickH1",
        "$n.ngC1Base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_base_2",
      "op": "logic.if",
      "args": [
        "$n.ngPickH2",
        "$n.ngC2Base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_base_3",
      "op": "logic.if",
      "args": [
        "$n.ngPickH3",
        "$n.ngC3Base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_base_4",
      "op": "logic.if",
      "args": [
        "$n.ngPickH4",
        "$n.ngC4Base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_base_5",
      "op": "logic.if",
      "args": [
        "$n.ngPickH5",
        "$n.ngC5Base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_base_6",
      "op": "logic.if",
      "args": [
        "$n.ngPickH6",
        "$n.ngC6Base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_base",
      "op": "agg.sum",
      "args": [
        "$n.ngPick_base_0",
        "$n.ngPick_base_1",
        "$n.ngPick_base_2",
        "$n.ngPick_base_3",
        "$n.ngPick_base_4",
        "$n.ngPick_base_5",
        "$n.ngPick_base_6"
      ]
    },
    {
      "id": "ngPick_tax_0",
      "op": "logic.if",
      "args": [
        "$n.ngPickH0",
        "$n.ngE0TTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tax_1",
      "op": "logic.if",
      "args": [
        "$n.ngPickH1",
        "$n.ngE1TTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tax_2",
      "op": "logic.if",
      "args": [
        "$n.ngPickH2",
        "$n.ngE2TTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tax_3",
      "op": "logic.if",
      "args": [
        "$n.ngPickH3",
        "$n.ngE3TTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tax_4",
      "op": "logic.if",
      "args": [
        "$n.ngPickH4",
        "$n.ngE4TTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tax_5",
      "op": "logic.if",
      "args": [
        "$n.ngPickH5",
        "$n.ngE5TTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tax_6",
      "op": "logic.if",
      "args": [
        "$n.ngPickH6",
        "$n.ngE6TTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tax",
      "op": "agg.sum",
      "args": [
        "$n.ngPick_tax_0",
        "$n.ngPick_tax_1",
        "$n.ngPick_tax_2",
        "$n.ngPick_tax_3",
        "$n.ngPick_tax_4",
        "$n.ngPick_tax_5",
        "$n.ngPick_tax_6"
      ]
    },
    {
      "id": "ngPick_gross_0",
      "op": "logic.if",
      "args": [
        "$n.ngPickH0",
        "$n.ngE0Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_gross_1",
      "op": "logic.if",
      "args": [
        "$n.ngPickH1",
        "$n.ngE1Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_gross_2",
      "op": "logic.if",
      "args": [
        "$n.ngPickH2",
        "$n.ngE2Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_gross_3",
      "op": "logic.if",
      "args": [
        "$n.ngPickH3",
        "$n.ngE3Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_gross_4",
      "op": "logic.if",
      "args": [
        "$n.ngPickH4",
        "$n.ngE4Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_gross_5",
      "op": "logic.if",
      "args": [
        "$n.ngPickH5",
        "$n.ngE5Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_gross_6",
      "op": "logic.if",
      "args": [
        "$n.ngPickH6",
        "$n.ngE6Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_gross",
      "op": "agg.sum",
      "args": [
        "$n.ngPick_gross_0",
        "$n.ngPick_gross_1",
        "$n.ngPick_gross_2",
        "$n.ngPick_gross_3",
        "$n.ngPick_gross_4",
        "$n.ngPick_gross_5",
        "$n.ngPick_gross_6"
      ]
    },
    {
      "id": "ngPick_whSubj_0",
      "op": "logic.if",
      "args": [
        "$n.ngPickH0",
        "$n.ngE0Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_whSubj_1",
      "op": "logic.if",
      "args": [
        "$n.ngPickH1",
        "$n.ngE1Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_whSubj_2",
      "op": "logic.if",
      "args": [
        "$n.ngPickH2",
        "$n.ngE2Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_whSubj_3",
      "op": "logic.if",
      "args": [
        "$n.ngPickH3",
        "$n.ngE3Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_whSubj_4",
      "op": "logic.if",
      "args": [
        "$n.ngPickH4",
        "$n.ngE4Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_whSubj_5",
      "op": "logic.if",
      "args": [
        "$n.ngPickH5",
        "$n.ngE5Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_whSubj_6",
      "op": "logic.if",
      "args": [
        "$n.ngPickH6",
        "$n.ngE6Gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_whSubj",
      "op": "agg.sum",
      "args": [
        "$n.ngPick_whSubj_0",
        "$n.ngPick_whSubj_1",
        "$n.ngPick_whSubj_2",
        "$n.ngPick_whSubj_3",
        "$n.ngPick_whSubj_4",
        "$n.ngPick_whSubj_5",
        "$n.ngPick_whSubj_6"
      ]
    },
    {
      "id": "ngPick_wh_0",
      "op": "logic.if",
      "args": [
        "$n.ngPickH0",
        "$n.ngE0WhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_wh_1",
      "op": "logic.if",
      "args": [
        "$n.ngPickH1",
        "$n.ngE1WhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_wh_2",
      "op": "logic.if",
      "args": [
        "$n.ngPickH2",
        "$n.ngE2WhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_wh_3",
      "op": "logic.if",
      "args": [
        "$n.ngPickH3",
        "$n.ngE3WhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_wh_4",
      "op": "logic.if",
      "args": [
        "$n.ngPickH4",
        "$n.ngE4WhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_wh_5",
      "op": "logic.if",
      "args": [
        "$n.ngPickH5",
        "$n.ngE5WhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_wh_6",
      "op": "logic.if",
      "args": [
        "$n.ngPickH6",
        "$n.ngE6WhProg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_wh",
      "op": "agg.sum",
      "args": [
        "$n.ngPick_wh_0",
        "$n.ngPick_wh_1",
        "$n.ngPick_wh_2",
        "$n.ngPick_wh_3",
        "$n.ngPick_wh_4",
        "$n.ngPick_wh_5",
        "$n.ngPick_wh_6"
      ]
    },
    {
      "id": "ngPick_tier1_0",
      "op": "logic.if",
      "args": [
        "$n.ngPickH0",
        "$n.ngE0T1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tier1_1",
      "op": "logic.if",
      "args": [
        "$n.ngPickH1",
        "$n.ngE1T1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tier1_2",
      "op": "logic.if",
      "args": [
        "$n.ngPickH2",
        "$n.ngE2T1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tier1_3",
      "op": "logic.if",
      "args": [
        "$n.ngPickH3",
        "$n.ngE3T1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tier1_4",
      "op": "logic.if",
      "args": [
        "$n.ngPickH4",
        "$n.ngE4T1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tier1_5",
      "op": "logic.if",
      "args": [
        "$n.ngPickH5",
        "$n.ngE5T1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tier1_6",
      "op": "logic.if",
      "args": [
        "$n.ngPickH6",
        "$n.ngE6T1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_tier1",
      "op": "agg.sum",
      "args": [
        "$n.ngPick_tier1_0",
        "$n.ngPick_tier1_1",
        "$n.ngPick_tier1_2",
        "$n.ngPick_tier1_3",
        "$n.ngPick_tier1_4",
        "$n.ngPick_tier1_5",
        "$n.ngPick_tier1_6"
      ]
    },
    {
      "id": "ngPick_net_0",
      "op": "logic.if",
      "args": [
        "$n.ngPickH0",
        "$n.ngE0Net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_net_1",
      "op": "logic.if",
      "args": [
        "$n.ngPickH1",
        "$n.ngE1Net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_net_2",
      "op": "logic.if",
      "args": [
        "$n.ngPickH2",
        "$n.ngE2Net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_net_3",
      "op": "logic.if",
      "args": [
        "$n.ngPickH3",
        "$n.ngE3Net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_net_4",
      "op": "logic.if",
      "args": [
        "$n.ngPickH4",
        "$n.ngE4Net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_net_5",
      "op": "logic.if",
      "args": [
        "$n.ngPickH5",
        "$n.ngE5Net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_net_6",
      "op": "logic.if",
      "args": [
        "$n.ngPickH6",
        "$n.ngE6Net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ngPick_net",
      "op": "agg.sum",
      "args": [
        "$n.ngPick_net_0",
        "$n.ngPick_net_1",
        "$n.ngPick_net_2",
        "$n.ngPick_net_3",
        "$n.ngPick_net_4",
        "$n.ngPick_net_5",
        "$n.ngPick_net_6"
      ]
    },
    {
      "id": "mBase",
      "op": "logic.and",
      "args": [
        "$n.isAmtPos",
        "$n.isModeBase"
      ]
    },
    {
      "id": "mGross",
      "op": "logic.and",
      "args": [
        "$n.isAmtPos",
        "$n.isModeGross"
      ]
    },
    {
      "id": "mNetOff",
      "op": "logic.and",
      "args": [
        "$n.isAmtPos",
        "$n.isModeNet",
        "$n.notWithholding"
      ]
    },
    {
      "id": "mGrossOrNetOff",
      "op": "logic.or",
      "args": [
        "$n.mGross",
        "$n.mNetOff"
      ]
    },
    {
      "id": "mNetBase",
      "op": "logic.and",
      "args": [
        "$n.isAmtPos",
        "$n.isModeNet",
        "$in.withholding",
        "$n.notGrossWh"
      ]
    },
    {
      "id": "mNetGross",
      "op": "logic.and",
      "args": [
        "$n.isAmtPos",
        "$n.isModeNet",
        "$in.withholding",
        "$n.useGrossWh"
      ]
    },
    {
      "id": "sel_base_0",
      "op": "logic.if",
      "args": [
        "$n.mBase",
        "$n.checkedAmount",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_base_1",
      "op": "logic.if",
      "args": [
        "$n.mGrossOrNetOff",
        "$n.gsBase",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_base_2",
      "op": "logic.if",
      "args": [
        "$n.mNetBase",
        "$n.nbPick_base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_base_3",
      "op": "logic.if",
      "args": [
        "$n.mNetGross",
        "$n.ngPick_base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "final_base",
      "op": "agg.sum",
      "args": [
        "$n.sel_base_0",
        "$n.sel_base_1",
        "$n.sel_base_2",
        "$n.sel_base_3"
      ]
    },
    {
      "id": "sel_tax_0",
      "op": "logic.if",
      "args": [
        "$n.mBase",
        "$n.bBaseTTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_tax_1",
      "op": "logic.if",
      "args": [
        "$n.mGrossOrNetOff",
        "$n.bGrossTTax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_tax_2",
      "op": "logic.if",
      "args": [
        "$n.mNetBase",
        "$n.nbPick_tax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_tax_3",
      "op": "logic.if",
      "args": [
        "$n.mNetGross",
        "$n.ngPick_tax",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "final_tax",
      "op": "agg.sum",
      "args": [
        "$n.sel_tax_0",
        "$n.sel_tax_1",
        "$n.sel_tax_2",
        "$n.sel_tax_3"
      ]
    },
    {
      "id": "sel_gross_0",
      "op": "logic.if",
      "args": [
        "$n.mBase",
        "$n.bBaseGross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_gross_1",
      "op": "logic.if",
      "args": [
        "$n.mGrossOrNetOff",
        "$n.bGrossGross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_gross_2",
      "op": "logic.if",
      "args": [
        "$n.mNetBase",
        "$n.nbPick_gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_gross_3",
      "op": "logic.if",
      "args": [
        "$n.mNetGross",
        "$n.ngPick_gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "final_gross",
      "op": "agg.sum",
      "args": [
        "$n.sel_gross_0",
        "$n.sel_gross_1",
        "$n.sel_gross_2",
        "$n.sel_gross_3"
      ]
    },
    {
      "id": "sel_whSubj_0",
      "op": "logic.if",
      "args": [
        "$n.mBase",
        "$n.bBaseWhSubj",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_whSubj_1",
      "op": "logic.if",
      "args": [
        "$n.mGrossOrNetOff",
        "$n.bGrossWhSubj",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_whSubj_2",
      "op": "logic.if",
      "args": [
        "$n.mNetBase",
        "$n.nbPick_whSubj",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_whSubj_3",
      "op": "logic.if",
      "args": [
        "$n.mNetGross",
        "$n.ngPick_whSubj",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "final_whSubj",
      "op": "agg.sum",
      "args": [
        "$n.sel_whSubj_0",
        "$n.sel_whSubj_1",
        "$n.sel_whSubj_2",
        "$n.sel_whSubj_3"
      ]
    },
    {
      "id": "sel_wh_0",
      "op": "logic.if",
      "args": [
        "$n.mBase",
        "$n.bBaseWh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_wh_1",
      "op": "logic.if",
      "args": [
        "$n.mGrossOrNetOff",
        "$n.bGrossWh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_wh_2",
      "op": "logic.if",
      "args": [
        "$n.mNetBase",
        "$n.nbPick_wh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_wh_3",
      "op": "logic.if",
      "args": [
        "$n.mNetGross",
        "$n.ngPick_wh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "final_wh",
      "op": "agg.sum",
      "args": [
        "$n.sel_wh_0",
        "$n.sel_wh_1",
        "$n.sel_wh_2",
        "$n.sel_wh_3"
      ]
    },
    {
      "id": "sel_tier1_0",
      "op": "logic.if",
      "args": [
        "$n.mBase",
        "$n.bBaseT1",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_tier1_1",
      "op": "logic.if",
      "args": [
        "$n.mGrossOrNetOff",
        "$n.bGrossT1",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_tier1_2",
      "op": "logic.if",
      "args": [
        "$n.mNetBase",
        "$n.nbPick_tier1",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_tier1_3",
      "op": "logic.if",
      "args": [
        "$n.mNetGross",
        "$n.ngPick_tier1",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "final_tier1",
      "op": "agg.sum",
      "args": [
        "$n.sel_tier1_0",
        "$n.sel_tier1_1",
        "$n.sel_tier1_2",
        "$n.sel_tier1_3"
      ]
    },
    {
      "id": "sel_net_0",
      "op": "logic.if",
      "args": [
        "$n.mBase",
        "$n.bBaseNet",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_net_1",
      "op": "logic.if",
      "args": [
        "$n.mGrossOrNetOff",
        "$n.bGrossNet",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_net_2",
      "op": "logic.if",
      "args": [
        "$n.mNetBase",
        "$n.nbPick_net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "sel_net_3",
      "op": "logic.if",
      "args": [
        "$n.mNetGross",
        "$n.ngPick_net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "final_net",
      "op": "agg.sum",
      "args": [
        "$n.sel_net_0",
        "$n.sel_net_1",
        "$n.sel_net_2",
        "$n.sel_net_3"
      ]
    },
    {
      "id": "final_tier2",
      "op": "math.sub",
      "args": [
        "$n.final_wh",
        "$n.final_tier1"
      ]
    },
    {
      "id": "actBase",
      "op": "logic.if",
      "args": [
        "$n.isModeBase",
        "$n.final_base",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "actGross",
      "op": "logic.if",
      "args": [
        "$n.isModeGross",
        "$n.final_gross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "actNet",
      "op": "logic.if",
      "args": [
        "$n.isModeNet",
        "$n.final_net",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "actualForMode",
      "op": "agg.sum",
      "args": [
        "$n.actBase",
        "$n.actGross",
        "$n.actNet"
      ]
    },
    {
      "id": "diff",
      "op": "math.sub",
      "args": [
        "$n.actualForMode",
        "$n.checkedAmount"
      ]
    },
    {
      "id": "exactMatch",
      "op": "logic.eq",
      "args": [
        "$n.diff",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "validatedAmount",
      "ref": "$n.checkedAmount",
      "type": "money"
    },
    {
      "id": "base",
      "ref": "$n.final_base",
      "type": "money"
    },
    {
      "id": "tax",
      "ref": "$n.final_tax",
      "type": "money"
    },
    {
      "id": "gross",
      "ref": "$n.final_gross",
      "type": "money"
    },
    {
      "id": "withholding",
      "ref": "$n.final_wh",
      "type": "money"
    },
    {
      "id": "tier1",
      "ref": "$n.final_tier1",
      "type": "money"
    },
    {
      "id": "tier2",
      "ref": "$n.final_tier2",
      "type": "money"
    },
    {
      "id": "net",
      "ref": "$n.final_net",
      "type": "money"
    },
    {
      "id": "whSubject",
      "ref": "$n.final_whSubj",
      "type": "money"
    },
    {
      "id": "exactMatch",
      "ref": "$n.exactMatch",
      "type": "boolean"
    },
    {
      "id": "diff",
      "ref": "$n.diff",
      "type": "integer"
    },
    {
      "id": "maxNet",
      "ref": "$n.mxNet",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "net",
          "gross"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "allowlist",
    "shareFields": [
      "mode",
      "amount",
      "taxRate",
      "rounding",
      "withholding",
      "whBasis"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "JP-BASE-100K-10PCT-FLOOR-EXCL",
      "JP-BASE-1.5M-NTA-2795-EXAMPLE",
      "JP-BASE-1M000005-SEAM",
      "JP-TAX-155-10PCT-FLOOR",
      "JP-TAX-155-10PCT-HALF-UP",
      "JP-TAX-155-10PCT-CEIL",
      "JP-TAX-104-8PCT-CEIL",
      "JP-BASE-100K-10PCT-GROSS-WH",
      "JP-NET-100K-EXACT-REVERSE",
      "JP-NET-99999-GAP-PREFER-ABOVE",
      "JP-GROSS-110K-EXACT-REVERSE"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "inverse"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
