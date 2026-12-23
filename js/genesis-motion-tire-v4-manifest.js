window.GENESIS_MOTION_TIRE_V4_MANIFEST = {
  "version": 5,
  "width": 2048,
  "height": 1152,
  "models": [
    {
      "id": "g70",
      "name": "G70",
      "views": {
        "three": {
          "id": "g70",
          "view": "three",
          "source": "g70-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 278,
            "minY": 336,
            "maxX": 1769,
            "maxY": 926
          },
          "ground": 925.7411764705882,
          "wheels": [
            {
              "cx": 926.1176470588235,
              "cy": 788.3294117647059,
              "a": 80.47669739452168,
              "b": -3.764705882352941,
              "ry": 109.92941176470588,
              "hx": 917.8352941176471,
              "hy": 788.3294117647059,
              "rx": 80.56470588235294,
              "part": "front",
              "rect": {
                "x": 794,
                "y": 650,
                "w": 235,
                "h": 277
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": "front-brake.png",
              "hub": {
                "x": 917.8352941176471,
                "y": 788.3294117647059
              },
              "tireRy": 137.41176470588235,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 235,
                "height": 277
              },
              "tireOuterRatio": 1.23,
              "sidewallPixelCount": 13659,
              "treadPixelCount": 7225,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1637.6470588235293,
              "cy": 723.5764705882353,
              "a": 55.71255938615997,
              "b": -0.7529411764705882,
              "ry": 93.36470588235294,
              "hx": 1630.1176470588234,
              "hy": 722.8235294117646,
              "rx": 55.71764705882353,
              "part": "rear",
              "rect": {
                "x": 1545,
                "y": 605,
                "w": 165,
                "h": 237
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": "rear-brake.png",
              "hub": {
                "x": 1630.1176470588234,
                "y": 722.8235294117646
              },
              "tireRy": 116.70588235294117,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 165,
                "height": 237
              },
              "tireOuterRatio": 1.23,
              "sidewallPixelCount": 7796,
              "treadPixelCount": 4233,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g70/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "g70",
          "view": "side",
          "source": "g70-side-left.webp",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 164,
            "minY": 353,
            "maxX": 1883,
            "maxY": 888
          },
          "ground": 891.1058823529412,
          "wheels": [
            {
              "cx": 433.6941176470588,
              "cy": 764.9882352941177,
              "a": 99.38823529411765,
              "b": 0,
              "ry": 100.89411764705882,
              "hx": 433.6941176470588,
              "hy": 764.9882352941177,
              "rx": 99.38823529411765,
              "part": "front",
              "rect": {
                "x": 306,
                "y": 635,
                "w": 255,
                "h": 260
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": "front-brake.png",
              "hub": {
                "x": 433.6941176470588,
                "y": 764.9882352941177
              },
              "tireRy": 126.11764705882352,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 255,
                "height": 260
              },
              "tireOuterRatio": 1.25,
              "sidewallPixelCount": 16901,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1532.9882352941177,
              "cy": 764.9882352941177,
              "a": 99.38823529411765,
              "b": 0,
              "ry": 100.89411764705882,
              "hx": 1532.9882352941177,
              "hy": 764.9882352941177,
              "rx": 99.38823529411765,
              "part": "rear",
              "rect": {
                "x": 1405,
                "y": 635,
                "w": 256,
                "h": 260
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": "rear-brake.png",
              "hub": {
                "x": 1532.9882352941177,
                "y": 764.9882352941177
              },
              "tireRy": 126.11764705882352,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 256,
                "height": 260
              },
              "tireOuterRatio": 1.25,
              "sidewallPixelCount": 16856,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g70/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "g70shooting",
      "name": "G70 Shooting Brake",
      "views": {
        "three": {
          "id": "g70shooting",
          "view": "three",
          "source": "g70shooting-right.png",
          "heading": 1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 299,
            "minY": 359,
            "maxX": 1742,
            "maxY": 923
          },
          "ground": 926.6823529411765,
          "wheels": [
            {
              "cx": 1143.7176470588236,
              "cy": 792.0941176470589,
              "a": 78.35292704469047,
              "b": 10.541176470588235,
              "ry": 107.67058823529412,
              "hx": 1149.7411764705882,
              "hy": 791.3411764705883,
              "rx": 79.05882352941177,
              "part": "front",
              "rect": {
                "x": 1043,
                "y": 656,
                "w": 231,
                "h": 272
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": "front-brake.png",
              "hub": {
                "x": 1149.7411764705882,
                "y": 791.3411764705883
              },
              "tireRy": 134.58823529411765,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 231,
                "height": 272
              },
              "tireOuterRatio": 1.23,
              "sidewallPixelCount": 12899,
              "treadPixelCount": 6222,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 431.81176470588235,
              "cy": 738.2588235294118,
              "a": 54.4829816926134,
              "b": 3.388235294117647,
              "ry": 91.10588235294118,
              "hx": 437.45882352941175,
              "hy": 736.3764705882353,
              "rx": 54.588235294117645,
              "part": "rear",
              "rect": {
                "x": 361,
                "y": 623,
                "w": 162,
                "h": 231
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": "rear-brake.png",
              "hub": {
                "x": 437.45882352941175,
                "y": 736.3764705882353
              },
              "tireRy": 113.88235294117648,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 162,
                "height": 231
              },
              "tireOuterRatio": 1.23,
              "sidewallPixelCount": 7699,
              "treadPixelCount": 3588,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g70shooting/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "g70shooting",
          "view": "side",
          "source": "g70shooting-side-right.png",
          "heading": 1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 160,
            "minY": 356,
            "maxX": 1887,
            "maxY": 896
          },
          "ground": 902.0235294117647,
          "wheels": [
            {
              "cx": 1620.3294117647058,
              "cy": 768,
              "a": 102.4,
              "b": 0,
              "ry": 102.4,
              "hx": 1620.3294117647058,
              "hy": 768,
              "rx": 102.4,
              "part": "front",
              "rect": {
                "x": 1490,
                "y": 638,
                "w": 261,
                "h": 260
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": "front-brake.png",
              "hub": {
                "x": 1620.3294117647058,
                "y": 768
              },
              "tireRy": 128,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 261,
                "height": 260
              },
              "tireOuterRatio": 1.24,
              "sidewallPixelCount": 17162,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 505.9764705882353,
              "cy": 774.0235294117647,
              "a": 102.4,
              "b": 0,
              "ry": 102.4,
              "hx": 505.9764705882353,
              "hy": 774.0235294117647,
              "rx": 102.4,
              "part": "rear",
              "rect": {
                "x": 376,
                "y": 644,
                "w": 260,
                "h": 260
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": "rear-brake.png",
              "hub": {
                "x": 505.9764705882353,
                "y": 774.0235294117647
              },
              "tireRy": 128,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 260,
                "height": 260
              },
              "tireOuterRatio": 1.24,
              "sidewallPixelCount": 15987,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g70shooting/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "g80",
      "name": "G80",
      "views": {
        "three": {
          "id": "g80",
          "view": "three",
          "source": "g80-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 274,
            "minY": 290,
            "maxX": 1769,
            "maxY": 946
          },
          "ground": 935.7176470588234,
          "wheels": [
            {
              "cx": 1078.964705882353,
              "cy": 782.3058823529411,
              "a": 68.36855142190312,
              "b": -4.517647058823529,
              "ry": 122.72941176470589,
              "hx": 1070.6823529411765,
              "hy": 781.5529411764705,
              "rx": 68.51764705882353,
              "part": "front",
              "rect": {
                "x": 965,
                "y": 627,
                "w": 202,
                "h": 311
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 1070.6823529411765,
                "y": 781.5529411764705
              },
              "tireRy": 153.41176470588235,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 202,
                "height": 311
              },
              "tireOuterRatio": 1.24,
              "sidewallPixelCount": 13720,
              "treadPixelCount": 6787,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1678.3058823529411,
              "cy": 716.0470588235294,
              "a": 39.12397118273229,
              "b": -1.5058823529411764,
              "ry": 95.62352941176471,
              "hx": 1671.5294117647059,
              "hy": 714.5411764705882,
              "rx": 39.15294117647059,
              "part": "rear",
              "rect": {
                "x": 1612,
                "y": 595,
                "w": 118,
                "h": 242
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1671.5294117647059,
                "y": 714.5411764705882
              },
              "tireRy": 119.52941176470588,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 118,
                "height": 242
              },
              "tireOuterRatio": 1.23,
              "sidewallPixelCount": 5816,
              "treadPixelCount": 2987,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g80/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "g80",
          "view": "side",
          "source": "g80-side-left.webp",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 164,
            "minY": 335,
            "maxX": 1887,
            "maxY": 870
          },
          "ground": 866.2588235294118,
          "wheels": [
            {
              "cx": 433.6941176470588,
              "cy": 743.9058823529411,
              "a": 97.88235294117646,
              "b": 0,
              "ry": 97.88235294117646,
              "hx": 433.6941176470588,
              "hy": 743.9058823529411,
              "rx": 97.88235294117646,
              "part": "front",
              "rect": {
                "x": 308,
                "y": 618,
                "w": 252,
                "h": 252
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 433.6941176470588,
                "y": 743.9058823529411
              },
              "tireRy": 122.35294117647058,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 252,
                "height": 252
              },
              "tireOuterRatio": 1.25,
              "sidewallPixelCount": 16484,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1536,
              "cy": 743.9058823529411,
              "a": 97.88235294117646,
              "b": 0,
              "ry": 97.88235294117646,
              "hx": 1536,
              "hy": 743.9058823529411,
              "rx": 97.88235294117646,
              "part": "rear",
              "rect": {
                "x": 1410,
                "y": 618,
                "w": 252,
                "h": 252
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1536,
                "y": 743.9058823529411
              },
              "tireRy": 122.35294117647058,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 252,
                "height": 252
              },
              "tireOuterRatio": 1.25,
              "sidewallPixelCount": 16464,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g80/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "g90",
      "name": "G90",
      "views": {
        "three": {
          "id": "g90",
          "view": "three",
          "source": "g90-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 263,
            "minY": 328,
            "maxX": 1742,
            "maxY": 926
          },
          "ground": 917.835294117647,
          "wheels": [
            {
              "cx": 992,
              "cy": 771.0117647058823,
              "a": 71.8575753965336,
              "b": -2.635294117647059,
              "ry": 117.45882352941176,
              "hx": 983.3411764705883,
              "hy": 771.0117647058823,
              "rx": 71.90588235294118,
              "part": "front",
              "rect": {
                "x": 875,
                "y": 625,
                "w": 208,
                "h": 292
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 983.3411764705883,
                "y": 771.0117647058823
              },
              "tireRy": 146.8235294117647,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 208,
                "height": 292
              },
              "tireOuterRatio": 1.21,
              "sidewallPixelCount": 11911,
              "treadPixelCount": 6790,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1634.635294117647,
              "cy": 721.3176470588235,
              "a": 42.91104180336943,
              "b": 0.7529411764705882,
              "ry": 92.61176470588235,
              "hx": 1625.6,
              "hy": 719.8117647058823,
              "rx": 42.917647058823526,
              "part": "rear",
              "rect": {
                "x": 1563,
                "y": 606,
                "w": 127,
                "h": 231
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1625.6,
                "y": 719.8117647058823
              },
              "tireRy": 115.76470588235294,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 127,
                "height": 231
              },
              "tireOuterRatio": 1.21,
              "sidewallPixelCount": 5547,
              "treadPixelCount": 3163,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g90/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "g90",
          "view": "side",
          "source": "g90-side-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 137,
            "minY": 329,
            "maxX": 1917,
            "maxY": 870
          },
          "ground": 864,
          "wheels": [
            {
              "cx": 406.5882352941176,
              "cy": 737.8823529411765,
              "a": 100.89411764705882,
              "b": 0,
              "ry": 100.89411764705882,
              "hx": 406.5882352941176,
              "hy": 737.8823529411765,
              "rx": 100.89411764705882,
              "part": "front",
              "rect": {
                "x": 278,
                "y": 609,
                "w": 257,
                "h": 257
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 406.5882352941176,
                "y": 737.8823529411765
              },
              "tireRy": 126.11764705882352,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 257,
                "height": 257
              },
              "tireOuterRatio": 1.24,
              "sidewallPixelCount": 16661,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1551.0588235294117,
              "cy": 737.8823529411765,
              "a": 100.89411764705882,
              "b": 0,
              "ry": 100.89411764705882,
              "hx": 1551.0588235294117,
              "hy": 737.8823529411765,
              "rx": 100.89411764705882,
              "part": "rear",
              "rect": {
                "x": 1422,
                "y": 609,
                "w": 258,
                "h": 257
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1551.0588235294117,
                "y": 737.8823529411765
              },
              "tireRy": 126.11764705882352,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 258,
                "height": 257
              },
              "tireOuterRatio": 1.24,
              "sidewallPixelCount": 16685,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "g90/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "gv60-magma",
      "name": "GV60 Magma",
      "views": {
        "three": {
          "id": "gv60-magma",
          "view": "three",
          "source": "gv60-magma-right.png",
          "heading": 1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 255,
            "minY": 270,
            "maxX": 1796,
            "maxY": 959
          },
          "ground": 957.929411764706,
          "wheels": [
            {
              "cx": 988.6117647058824,
              "cy": 795.1058823529412,
              "a": 77.18657035779357,
              "b": 7.529411764705882,
              "ry": 130.25882352941176,
              "hx": 1002.9176470588235,
              "hy": 792.8470588235294,
              "rx": 77.55294117647058,
              "part": "front",
              "rect": {
                "x": 891,
                "y": 634,
                "w": 224,
                "h": 322
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": "front-brake.png",
              "hub": {
                "x": 1002.9176470588235,
                "y": 792.8470588235294
              },
              "tireRy": 162.8235294117647,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 224,
                "height": 322
              },
              "tireOuterRatio": 1.21,
              "sidewallPixelCount": 14160,
              "treadPixelCount": 8091,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 337.3176470588235,
              "cy": 746.1647058823529,
              "a": 52.705882352941174,
              "b": 0,
              "ry": 109.92941176470588,
              "hx": 350.11764705882354,
              "hy": 747.6705882352941,
              "rx": 52.705882352941174,
              "part": "rear",
              "rect": {
                "x": 270,
                "y": 609,
                "w": 155,
                "h": 275
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": "rear-brake.png",
              "hub": {
                "x": 350.11764705882354,
                "y": 747.6705882352941
              },
              "tireRy": 137.41176470588235,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 155,
                "height": 275
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 8442,
              "treadPixelCount": 4687,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv60-magma/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "gv60-magma",
          "view": "side",
          "source": "gv60-magma-side-right.png",
          "heading": 1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 131,
            "minY": 286,
            "maxX": 1909,
            "maxY": 922
          },
          "ground": 923.8588235294117,
          "wheels": [
            {
              "cx": 1596.235294117647,
              "cy": 777.035294117647,
              "a": 117.45882352941176,
              "b": 0,
              "ry": 117.45882352941176,
              "hx": 1596.235294117647,
              "hy": 777.035294117647,
              "rx": 117.45882352941176,
              "part": "front",
              "rect": {
                "x": 1451,
                "y": 631,
                "w": 291,
                "h": 292
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": "front-brake.png",
              "hub": {
                "x": 1596.235294117647,
                "y": 777.035294117647
              },
              "tireRy": 146.8235294117647,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 291,
                "height": 292
              },
              "tireOuterRatio": 1.21,
              "sidewallPixelCount": 19465,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 430.6823529411765,
              "cy": 777.035294117647,
              "a": 117.45882352941176,
              "b": 0,
              "ry": 117.45882352941176,
              "hx": 430.6823529411765,
              "hy": 777.035294117647,
              "rx": 117.45882352941176,
              "part": "rear",
              "rect": {
                "x": 285,
                "y": 631,
                "w": 291,
                "h": 292
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": "rear-brake.png",
              "hub": {
                "x": 430.6823529411765,
                "y": 777.035294117647
              },
              "tireRy": 146.8235294117647,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 291,
                "height": 292
              },
              "tireOuterRatio": 1.21,
              "sidewallPixelCount": 19466,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv60-magma/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "gv60",
      "name": "GV60",
      "views": {
        "three": {
          "id": "gv60",
          "view": "three",
          "source": "gv60-right.png",
          "heading": 1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 125,
            "minY": 211,
            "maxX": 1922,
            "maxY": 1042
          },
          "ground": 1044.894117647059,
          "wheels": [
            {
              "cx": 1055.6235294117646,
              "cy": 851.9529411764706,
              "a": 102.68748571848174,
              "b": 9.788235294117648,
              "ry": 154.35294117647058,
              "hx": 1066.9176470588236,
              "hy": 848.5647058823529,
              "rx": 103.15294117647059,
              "part": "front",
              "rect": {
                "x": 928,
                "y": 663,
                "w": 293,
                "h": 378
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 1066.9176470588236,
                "y": 848.5647058823529
              },
              "tireRy": 192.94117647058823,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 293,
                "height": 378
              },
              "tireOuterRatio": 1.2,
              "sidewallPixelCount": 20962,
              "treadPixelCount": 12676,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 228.14117647058822,
              "cy": 757.0823529411765,
              "a": 63.08550796243851,
              "b": 4.517647058823529,
              "ry": 122.35294117647058,
              "hx": 240.94117647058823,
              "hy": 757.4588235294118,
              "rx": 63.247058823529414,
              "part": "rear",
              "rect": {
                "x": 149,
                "y": 607,
                "w": 182,
                "h": 300
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 240.94117647058823,
                "y": 757.4588235294118
              },
              "tireRy": 152.94117647058823,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 182,
                "height": 300
              },
              "tireOuterRatio": 1.2,
              "sidewallPixelCount": 10275,
              "treadPixelCount": 6160,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv60/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "gv60",
          "view": "side",
          "source": "gv60-side-right.png",
          "heading": 1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 126,
            "minY": 283,
            "maxX": 1921,
            "maxY": 952
          },
          "ground": 957.7411764705882,
          "wheels": [
            {
              "cx": 1608.2823529411764,
              "cy": 804.1411764705882,
              "a": 118.96470588235294,
              "b": 0,
              "ry": 120.47058823529412,
              "hx": 1608.2823529411764,
              "hy": 804.1411764705882,
              "rx": 118.96470588235294,
              "part": "front",
              "rect": {
                "x": 1461,
                "y": 655,
                "w": 295,
                "h": 298
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 1608.2823529411764,
                "y": 804.1411764705882
              },
              "tireRy": 150.58823529411765,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 295,
                "height": 298
              },
              "tireOuterRatio": 1.21,
              "sidewallPixelCount": 20175,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 406.5882352941176,
              "cy": 807.1529411764706,
              "a": 118.96470588235294,
              "b": 0,
              "ry": 120.47058823529412,
              "hx": 406.5882352941176,
              "hy": 807.1529411764706,
              "rx": 118.96470588235294,
              "part": "rear",
              "rect": {
                "x": 259,
                "y": 658,
                "w": 295,
                "h": 298
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 406.5882352941176,
                "y": 807.1529411764706
              },
              "tireRy": 150.58823529411765,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 295,
                "height": 298
              },
              "tireOuterRatio": 1.21,
              "sidewallPixelCount": 20129,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv60/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "gv70",
      "name": "GV70",
      "views": {
        "three": {
          "id": "gv70",
          "view": "three",
          "source": "gv70-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 106,
            "minY": 187,
            "maxX": 1943,
            "maxY": 1044
          },
          "ground": 1036.5176470588235,
          "wheels": [
            {
              "cx": 1045.835294117647,
              "cy": 853.4588235294118,
              "a": 90.2744757329453,
              "b": -3.764705882352941,
              "ry": 146.4470588235294,
              "hx": 1034.5411764705882,
              "hy": 850.8235294117646,
              "rx": 90.35294117647058,
              "part": "front",
              "rect": {
                "x": 897,
                "y": 668,
                "w": 264,
                "h": 371
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 1034.5411764705882,
                "y": 850.8235294117646
              },
              "tireRy": 183.05882352941177,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 264,
                "height": 371
              },
              "tireOuterRatio": 1.24,
              "sidewallPixelCount": 21563,
              "treadPixelCount": 10870,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1828.5176470588235,
              "cy": 765.364705882353,
              "a": 58.14734178276238,
              "b": -4.894117647058824,
              "ry": 116.32941176470588,
              "hx": 1817.6,
              "hy": 764.9882352941177,
              "rx": 58.35294117647059,
              "part": "rear",
              "rect": {
                "x": 1732,
                "y": 620,
                "w": 171,
                "h": 291
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1817.6,
                "y": 764.9882352941177
              },
              "tireRy": 145.41176470588235,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 171,
                "height": 291
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 9939,
              "treadPixelCount": 5443,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv70/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "gv70",
          "view": "side",
          "source": "gv70-side-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 114,
            "minY": 250,
            "maxX": 1934,
            "maxY": 924
          },
          "ground": 914.4470588235293,
          "wheels": [
            {
              "cx": 421.6470588235294,
              "cy": 774.0235294117647,
              "a": 109.92941176470588,
              "b": 0,
              "ry": 109.92941176470588,
              "hx": 421.6470588235294,
              "hy": 774.0235294117647,
              "rx": 109.92941176470588,
              "part": "front",
              "rect": {
                "x": 284,
                "y": 636,
                "w": 275,
                "h": 276
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 421.6470588235294,
                "y": 774.0235294117647
              },
              "tireRy": 137.41176470588235,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 275,
                "height": 276
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 17860,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1593.2235294117647,
              "cy": 777.035294117647,
              "a": 109.92941176470588,
              "b": 0,
              "ry": 109.92941176470588,
              "hx": 1593.2235294117647,
              "hy": 777.035294117647,
              "rx": 109.92941176470588,
              "part": "rear",
              "rect": {
                "x": 1456,
                "y": 639,
                "w": 275,
                "h": 276
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1593.2235294117647,
                "y": 777.035294117647
              },
              "tireRy": 137.41176470588235,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 275,
                "height": 276
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 17931,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv70/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "gv90",
      "name": "GV80 (source: gv90)",
      "views": {
        "three": {
          "id": "gv90",
          "view": "three",
          "source": "gv90-left.png",
          "heading": 1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 160,
            "minY": 178,
            "maxX": 1890,
            "maxY": 1017
          },
          "ground": 1014.4941176470588,
          "wheels": [
            {
              "cx": 1018.3529411764706,
              "cy": 821.0823529411765,
              "a": 95.6739098407787,
              "b": 7.905882352941177,
              "ry": 154.72941176470587,
              "hx": 1027.0117647058823,
              "hy": 819.2,
              "rx": 96,
              "part": "front",
              "rect": {
                "x": 900,
                "y": 632,
                "w": 273,
                "h": 378
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 1027.0117647058823,
                "y": 819.2
              },
              "tireRy": 193.41176470588235,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 273,
                "height": 378
              },
              "tireOuterRatio": 1.2,
              "sidewallPixelCount": 19690,
              "treadPixelCount": 11822,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 282.3529411764706,
              "cy": 739.7647058823529,
              "a": 58.60862390337919,
              "b": 3.764705882352941,
              "ry": 122.35294117647058,
              "hx": 288.3764705882353,
              "hy": 739.3882352941176,
              "rx": 58.72941176470588,
              "part": "rear",
              "rect": {
                "x": 208,
                "y": 589,
                "w": 170,
                "h": 301
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 288.3764705882353,
                "y": 739.3882352941176
              },
              "tireRy": 152.94117647058823,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 170,
                "height": 301
              },
              "tireOuterRatio": 1.2,
              "sidewallPixelCount": 9411,
              "treadPixelCount": 5721,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv90/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "gv90",
          "view": "side",
          "source": "gv90-side-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 139,
            "minY": 263,
            "maxX": 1914,
            "maxY": 920
          },
          "ground": 921.9764705882353,
          "wheels": [
            {
              "cx": 424.65882352941173,
              "cy": 774.0235294117647,
              "a": 115.95294117647059,
              "b": 0,
              "ry": 115.95294117647059,
              "hx": 424.65882352941173,
              "hy": 774.0235294117647,
              "rx": 115.95294117647059,
              "part": "front",
              "rect": {
                "x": 280,
                "y": 629,
                "w": 290,
                "h": 290
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 424.65882352941173,
                "y": 774.0235294117647
              },
              "tireRy": 144.94117647058823,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 290,
                "height": 290
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 19846,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1551.0588235294117,
              "cy": 777.035294117647,
              "a": 115.95294117647059,
              "b": 0,
              "ry": 115.95294117647059,
              "hx": 1551.0588235294117,
              "hy": 777.035294117647,
              "rx": 115.95294117647059,
              "part": "rear",
              "rect": {
                "x": 1406,
                "y": 632,
                "w": 290,
                "h": 290
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1551.0588235294117,
                "y": 777.035294117647
              },
              "tireRy": 144.94117647058823,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 290,
                "height": 290
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 19914,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv90/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    },
    {
      "id": "gv90_1",
      "name": "GV90 (source: gv90_1)",
      "views": {
        "three": {
          "id": "gv90_1",
          "view": "three",
          "source": "gv90_1-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 332,
            "minY": 264,
            "maxX": 1713,
            "maxY": 968
          },
          "ground": 966.964705882353,
          "wheels": [
            {
              "cx": 1138.4470588235295,
              "cy": 796.6117647058824,
              "a": 66.94405038801388,
              "b": -3.011764705882353,
              "ry": 136.28235294117647,
              "hx": 1130.9176470588236,
              "hy": 795.8588235294118,
              "rx": 67.01176470588236,
              "part": "front",
              "rect": {
                "x": 1028,
                "y": 627,
                "w": 196,
                "h": 339
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 1130.9176470588236,
                "y": 795.8588235294118
              },
              "tireRy": 170.35294117647058,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 196,
                "height": 339
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 13523,
              "treadPixelCount": 7372,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1647.4352941176471,
              "cy": 739.3882352941176,
              "a": 41.40491922030689,
              "b": 0.7529411764705882,
              "ry": 109.92941176470588,
              "hx": 1637.6470588235293,
              "hy": 740.1411764705882,
              "rx": 41.411764705882355,
              "part": "rear",
              "rect": {
                "x": 1579,
                "y": 604,
                "w": 122,
                "h": 271
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1637.6470588235293,
                "y": 740.1411764705882
              },
              "tireRy": 137.41176470588235,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 122,
                "height": 271
              },
              "tireOuterRatio": 1.2,
              "sidewallPixelCount": 6060,
              "treadPixelCount": 3589,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv90_1/three/",
          "rollingBody": "rolling-body-v4.webp"
        },
        "side": {
          "id": "gv90_1",
          "view": "side",
          "source": "gv90_1-side-left.png",
          "heading": -1,
          "width": 2048,
          "height": 1152,
          "base": "base.webp",
          "body": "body.webp",
          "shadow": "shadow.webp",
          "bounds": {
            "minX": 113,
            "minY": 343,
            "maxX": 1920,
            "maxY": 988
          },
          "ground": 990.1176470588234,
          "wheels": [
            {
              "cx": 391.52941176470586,
              "cy": 837.2705882352941,
              "a": 111.43529411764706,
              "b": 0,
              "ry": 117.45882352941176,
              "hx": 391.52941176470586,
              "hy": 837.2705882352941,
              "rx": 111.43529411764706,
              "part": "front",
              "rect": {
                "x": 252,
                "y": 690,
                "w": 279,
                "h": 294
              },
              "texture": "front-wheel.png",
              "mask": "front-mask.png",
              "projected": "front-projected.png",
              "brake": null,
              "hub": {
                "x": 391.52941176470586,
                "y": 837.2705882352941
              },
              "tireRy": 146.8235294117647,
              "atlas": {
                "file": "front-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 279,
                "height": 294
              },
              "tireOuterRatio": 1.22,
              "sidewallPixelCount": 19305,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            },
            {
              "cx": 1554.070588235294,
              "cy": 843.2941176470588,
              "a": 114.4470588235294,
              "b": 0,
              "ry": 117.45882352941176,
              "hx": 1554.070588235294,
              "hy": 843.2941176470588,
              "rx": 114.4470588235294,
              "part": "rear",
              "rect": {
                "x": 1413,
                "y": 699,
                "w": 282,
                "h": 289
              },
              "texture": "rear-wheel.png",
              "mask": "rear-mask.png",
              "projected": "rear-projected.png",
              "brake": null,
              "hub": {
                "x": 1554.070588235294,
                "y": 843.2941176470588
              },
              "tireRy": 146.8235294117647,
              "atlas": {
                "file": "rear-tire-roll-v4.webp",
                "frames": 48,
                "cols": 8,
                "rows": 6,
                "width": 282,
                "height": 289
              },
              "tireOuterRatio": 1.2,
              "sidewallPixelCount": 17851,
              "treadPixelCount": 0,
              "overlay": "feathered-rim-and-tire"
            }
          ],
          "path": "gv90_1/side/",
          "rollingBody": "rolling-body-v4.webp"
        }
      }
    }
  ],
  "engine": "tire-dust-v4"
};
