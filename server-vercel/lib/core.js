// Proxy Pidz - logika backend (versi Vercel + Turso). Dipanggil dari api/index.js.

// ===================== EDIT BAGIAN INI =====================
const PLANS = [
  { days: 0.5, price: 15000 }, // 12 jam. Ganti lewat env PRICE_12H
  { days: 1, price: 5000 },   // harga bawaan (Rp). Ganti lewat env PRICE_1D / PRICE_7D
  { days: 7, price: 25000 },
];
const LOGO_B64 = "iVBORw0KGgoAAAANSUhEUgAAALAAAACwCAMAAACYaRRsAAABgFBMVEUTWqRXmOkRY9ii2PGZst5caZAUNmVapfoRcP2WmqceS2ne7fsflOWa0/sgq/6m3/107P5ojKNur/wA//8AAf9gYWZeqPp5ev9g0vxnxfxMds+mrP1wx/w3kvjf3Nwcy/0wm/iMtPoAOOCHsvshN5DCvLgodvOFgn2OzfzK5fwfIiYviLHFwbsZZbKBfXpFQj5/f3//f/8AAH8AAKo2fPQAqqpAPTxAP0eCe4K9wL//AP///wD/zLIAAAABAQT6+/wAWvUCZ/gEmPwEd/oBCS4quvwKp/3m6fAFh/oBOK0BSMvS5/sXtP0AJ5AkLEwOFjACVNb9/v4uNlMVFxgFRLUAGW/V1dYDF04up/vJyMsDNJYPJUonJyxHR0tytvwywv2y1/sCJXBRpvoAGogrmPlQVnAAKqdnZ2svh/k2NjeIiIxMuPu2trZsx/uTx/vV9f45RG2pqKqWlZUAOsuv6P0sePVpqvpw1/3M2u9Vqv9VVVUVIzR2dnYACE1DTHBOx/1Mjne3AAAAgHRSTlP+9P3+/v/+pAP//iXrVwQgCP8NAQH/aQLxm/4IZKz//2dm/5P+/5j/l0r//v8D//8CAwIDfwP/////AQEKAP7+/v7+/v7+/v7+/v///v///v4H///+///++v///v/+/////v7//P7///3///v//v/+//////77//7/A//+/////cq4VM0AACl0SURBVHja7Z2Hd9tWsv/RSIpFvViWW+w4m2yS3Vd+vZAgABIEm8BeVdgkUaKoXqhm/etv5l5UipKzu+9s8s7xPYltASTwweB7Z+ZWMeH/YoX5BvwN+BvwN+BvwM+VfH7RKPnFPzpwfnZuZsl5YGlmbjb/xwTOL0xZFs7ng7OzQfzbODSzkP9jAc/dUNr89NvvfKuPgzgpg8fV19+9naasUzNv/ijA+ZsZyro6iG9vb3/IOMv2dlyNr35HqKduXv0BgPML8Efw7etQPA58qhziGEfhQrKK3PHQ6tsgaiP/OwPPzaBtfQirygzjbVYf7BLDoje9DBMC6njch3Zeyv+OwK9AuXmwLdCGGK8ei0RiD02vx+OZ9/v98x7PjreJB6E0A7+AqeMD32w4vDj3OwHnwbrB15S2ibDVL57TekIUxeM0LcdioiKc7RUIsx74RVUztdeAPPPq9wC+MXEZL9IWPAKyiumWsLV1BaXT6VxtHbUujsV0xb+jEzszsoF8808HBvPmX8dVEC4ad91TFy1ao1DmTmd4xAN14pAw64GQqsZf58NTr/65wGCkabi1ylTBuDuHIsVN81tbR4T2aMvA7bBsbXg07HX448rBBiAXAzIgT/+jRv4bgdG8iNsE3D0wbuvoKC22WgDbOrpC224dGbj9viIptaMjKadsHSdO99HKjKrWfMHw1D8NGHwZmjcE2o3t1EEHR8JRq0XMetS6IqVzdIW0iqJIWORrNpXTOsML8RSt3ERdzIWn5v45wKC+lZqsMqDJgiCmgfaoNaJK2DJ52a0h0hq8UlTpKUouxfWGF4mDIiCDkVVQ8pux1OlmZgrLbwgvfwPwQjjok1XZC+/2AHR7dHQktEZGPWsddVC7vb6iDTWLNyopiqakUqlkiRsML97fEiPL6rt8eIaAzs1N3czMzDhdUP7vB84vvlqYg7KYN+Q7O1BVDs1bwXoGwCgHwruV3iK0WAYdyeBVNE0BCSNxKcl1asPjU50YWa4FwwsLNmh+em7lNRsKhcD2X6uTzwK/cjz3DGhuKjyHcgBX5kFcKEct/so08FavTwwLRRsgK8DKgBvN5XKKhDbOdQa12kViE4lleTBNQIOzC9Ovfe9q8ZpKS+htPrw093cAk9gbnP3pp9c/zWIiDhdZQO8AzuFUTBjxLI3eAYTLdoaKo8RlLEgbRV4gzpVKSTBxJ94bivdA7JXl3vRPvnehTk2WkRM+H8KUCX5iIe94qVIyz3gvCGZsjV6sNsAQtQBXBfne1UULd+voIt1qtcDXDnpQCCeIPB5HSURJQd4UECeBuFTqx+Xa8SkKWSOg5MEwyzNTD4iIsoxpx/O1bxLw4lR41lejl4M3C9euvXtLq9vGyOIFTXRa4lanVxsMa50alB5+XpG0QZTUONPASIwmhtKHD10IIOQmfhRIA2aSBDV5E1MPLwfWB1/9bO2bAJz/H+Gf0Fwc06zqul71MmgPYt9C6yLtAN7a6vQBsTYw1UB92UAxeCkwKFiSCG+2FAcNXPBoS69uoW5s7p0dVuqHexE8EoC71UjtW/xtwPmpsE/WZAxmZoFEgPJeDFu2hVtgXXgDmjLoKZoDOTroRd28QJxD4EYJ3oMqD1mdXjdGURNigj/YwcASKZKACNaqQe0Lz/0W4MWl8Dt4X1785u2B/5QmiTEG6tvd0WDoUMQWwdWUvl3lqPeVDeCcDZySiCay/QEAa9cCXPFu/pQfQf3lBU+BPMDGjr9eOdBNKYeg9uV/A/BU3gdqgK9tnCWI/xLF+h6182DQgx8t3r5GgTsdlyDAp6m2fQ3gUi5KgJPoF2SZ98PlhJYgCJ4TnQr4QEiMBH+6njgjMRxlyM4uzcx9DXgBoq+GvHuQ2bD4prXeUbq+AfJiB9oR5A+dHspB6FBajBSam1eSVMnCNQycKkVTIIlGUlJrgKzx82Bjz06ByLjgOUyM6n6P54unUvgi0EwJkX+i+cBLwK/CeXjRwOsX0z30/gglKUetJvr73nG60+9rLTCvYvFq8TFc0ISWG+NNlVJo4lwuyRFRyEcFo8LtnVZGI8FjlMoXXUfkAkHusSvBcVkwEwQB+j0TjzTFeOVQo6TaAIi5AQS0Xg+BW30DF07VJBcuWFeWn/CWktFUTkpls10uDv6nXY1hHTmrA+w8Zf1S0Hc8lcB6oal/OTWR5d5CePEF4EUwsMxFIjtii+JynELAJDkEPnKg9cDAHVRw33IMNU1y40ajkuaiRdwSuLZUMouFqUKbunpyIFRAtCADCovmJsDriBzwJw4xinu1XnBq8XngufAKGjhWSRNcbFZEqgzhkgNg4l6f7WitXkcUTF5I0sdxochu64IeJDBwqdEA3mok5vUIlQQPsCdfdnYM2NidjsAnTSQurOsFf6IOyIy24k6HmLGQ/E4GBe+JHTRwI7buObv/OeIlUuVi8G3torMF2djRluXINPkJby6nSSnbviAFKQdVLpVLAnA7pgsJqGE7JycIe4fVLqYXCicnBQCuBxAYmQlyAUzsc7dQmLEqV5PB4R6KGJJLD35ssCX2IiUFc8UmaGIrTZxYD8KyUdNkbdy8NEHLWbBgXBqYoyiJdmRn9OUETPulsE58hL7u/cx8zlYLFHjdLHC6vozA/7rw5s2bpYnAc+FZBNYTPCq37KFNTHEzhjganOhtDYfgPKR++vj4yGgEKU9wcymSAxNYhYPUMkmBc1DnsuXIsnACsNT9NgveE4aTktmtUhOBeRt4fb1Z3yEWfr7SQQ7ZA61uiOi1ctm0AXwayaGJmUhMUUARWx1NwYDCkiAhP8EFYAmfAv6Hf0KSVjJSn1KOAO/UvQT2DmBPvF4mmuEliVfaCCxMAM4HoeTD/3eiJBZkAC4QCZcYg1d8TzUBWuG0Tn+rw/bkITxMB5E0Oeoo0CgasVEqFqqJHKl0SVpySQTe49cjVLTrkP8UGOUDL6WuS+vjwIUqlYSvD+WjGUHGLDyHFl4XMYyZwIk0T4FLANzpKxAB4YdL9uhiWCNZHElCTbcMsXDrMhdVzArHOXiTqZQBHPMSWJTECSN9GKQeslVS6YQTFzCxsA9f3/dm1RsDDlINoyS47IjwjsSDCIdvuBGJaeDDWFE8Qg1cQlrRlzAOWmEj2m+lR8c8hym7w6mZvEQTVQIMGQTAFgp3uvcEQkrSe/Lly3rki0dYh6MmMJGEAsBQvp99RWse484s8yH0EnWsdFrWg+ZNiyO9TZDakWoHXEKUTYtCFIGhUPGyHFFvKofJJ/KmJBMYIkbSLqCJqmFhhEWHdnJywjAn5AcELuh6c73wFNj3nB/2qVosci+SKFf2jNJiQvg5Rs0XiwQwSPQlQURiCSL0SFIQ+NJovgn4DDzNfwkt2JdzADdSBnDkBMKHvg46/nLiXaeZvI6Bg0f/oesE2QJm371jp4N/DgbfPAG+CU9jpNMTJHBw2bL3y0akSuq81IhEQhpaFlHFq2j0ClI3Ckz8A3dk5J3ceSoVzSXPkzkumWR5zgFcKoGG7xEYKt2XLyeGd4s1vSc7HqLhAhUKIBcIcFuhtjVq3l9s4MXZ2Tezb4zI8b/TNJVgGu12yRBoNVLtgRcAYlYCoVxxEn98fGX4s0sudWRmygK43iuBZQkrm2bQC++aKgZgD9+MgT8zXfG6F9vLJHCgJEhkhmwCJE6B372CLqFXLPogrHlj2dpCHpIJSMz4AYYOmlzSAj6C6VHfJUTRmAJ7zo7SfXooPeLNxH50xaUE4YplBQ5QubVkco1jWUh/IH3PlkASULMihgpQFBA4orvdXslrARvZhK5TYKCcChOn/71t4cVw8M9QgktLYOJQLLLPa0Z6Y3qAJoYN8/VfHmPTQ8ihwVG8kqNpKpyfc8I5twu1DUy7xkCPBA/VNMkk10rdUhKAQRJUwSAKCHTRzLUU5ZXPCOwvWE4NQ/MeAV6YAQujn3JYeCr88RIKJhpvZRTF/bW73ZOKRLKalDPCWYrF93+cjvb7KRLajszBAkBLpdb4HCsQAycZLsmUGGgNZUtCusXmEFhoRjDxIYEjdkICR5TPrbuBSaVbJsBYPvqgTEP0sICJ8wiFp7DNjKKYr7mA25EYOFe7IUFqWIskDfgjiMMofC51LoitNIiAYYG5tFtK7gIxqBk6XfBC84Ie2/FimkayNAgc16lyiWrYX2jaxLoB/OZ7KNNut2YAg14WZ2ZDmGLqA6ckcrFIG8xsA7PEpMIlx66B2zVMbvgIjjwLSXmQmmV24WwLyxGGnwMERj9wgko9OTmPRpNecBNODVu5BAJ/RIj+v02R0QYL+HuMviz20YaneyiKgLOtBgZOSpKd4qYk4hRElrsa5XKcEzh1zoo8JwroGDi+xHjWmN0Su0aAefSOAKzvnBix+Y4GDkwsYmjhpm4DV01g+vKXnBZ+Ff74Jygr9CcfpkARpmYRQ9Bo29GLAHMtIoo0y3KcAGfW1q7W1oS0gMFYaKVa4M7AwExyN5sF9N1sg2HRwpJpYczWQMkgZS84Mdoi3fH4wTlUx4BnPqLvHAM2ysp3WN7kWRnS9UhIlgzgLChYcgOfc7QTSDinB86xQKMC2kNJdrTL8iz6XdP/NhhobAgGsB8sTJtyJ8BH/NtGYXMHA4ff8MEGMNXwx/7lZZ8dB56bWpgK9pEQYoshY1kzOp9ikWoyhT4iR9IZbLRD3BWOIdW5cjwFtCywvZkU+GSKY+0A12iU2GwjyyCwF4BjOrAWDF+8EdgB9h1sIhEvUSA+uGlaWNJeT8OchtnZp7lEPhy8JP2Ovnx4lvi2pkyBISo3INWCRCaXi9LmZS4JtWqNTx+z56kkGvmctCxoZsaUkimLtZFtJLNMyQRuRM78eoSyglmXPR6GSSWrjeq67SVo2KCVDvqR4q+nCd4kYIlmRq+CmBdDtiOTrl40cMNIu0rEj4Gt0do5lgOHy3LnYFHatrBS32SD8kIjgy3R5j10TUmKlwDrhS9gVxSw93NK66RSfK6NwPNWpANlYJuuCY1JRcusWuN7k4HD0zUQcQxb2QoxMEZVV54IFib5GMfjCLMg8GmeXbPynN1sEoGzkCOAgRnCC3+XGSnZjvj9sdgOugkQayzmxcARlXjOBUyYdR6Btbis5LQ49BnfjAG/sYDzNyuo4RMvNoqkqA4GzgJwwwZOmfSl5JrAt0Aa0CwVBAYlDNGCY7A1l2VYg5WUMpTdchWBdRAwCRyY+gBwLlnLNilw0+2HAXg7HpdLOTU+G14Yt3DeR8rHcPg7GbohPJ1YRFekZCTShjebAhk2GuPAYE30BKU1yM5YgV2D/1kSLICWZcG8Jm67jcBZChwrmJ6g6f3Macp5Nds+wRaHxwlcJZJA4HimlKzFF9DGk4YMoJnqwzo330uCekHBD10o6EtJsSXqKNndXfC4oIRSI8v1k96GIEI/tSdbNmgJrgE8D8Drd4aNC164EgkdTQK8Pg7MXjwC8Xbu8yA+C2NDY02kmymYZjJ4jBMnwUqpBjS9NgoeYjwm282SSgR/wPu2ze1wX+Q0SEIQ67fFjQMxMd8ol01aKMmyToExcIBMvaRQOWMTydPU1wt2I3QPgcWLx8Fgezu59hjPz+WfdAaycRw66tXm9+Yh/o8qCejWTlTqdezYFzxdwgt+NZl1F8qaRQl0G0KicktCV/HHREL4XPaWERnm1pSzD7GI3xPBNp3Xu94ETmJo0uyIQQ7naaKuqViaurCDzZ0MjE/DRK1aVnj0hW/cFr4JhjLy8BgbyxUYJfGf3e/dbm4U6RX37+si/7kLlafbNao9w3iI9T1ofVK6WUYQK8vmeAV0jFdEwVP2PlS9Rq/q5qG/gFA6uGGjkLDHejY9Hv8ynCNn1yFs8/OFHbbz+AjjjkBcWrtQZ6eYsTZoRr1I/HVz34QcK/t10fPZA65X4N+P0PSJxPsKFLQ+g4/yeX4k/kCsW7xPkw7TSGTzEN8Njx+2ygEcricmFVEIoN09rmMir6qPIS4BM0ScwHOLs3GVfz+BtbhhPsEZEQjY/gCMvw+HyfHi/o9gSGaeF98f7FPDvhevr48N5A14N4f7Rats3Iv+ZfHMccQum5UExLkD8X7D9fkLNd5jxEHIVelm8m8z8eN9E7K4sX+7d39wegj6TQDlGTlzsBeZXGBQpHJGAYuggwv+Mb59ffF/lumTboy9KlF87jqRymHMI+67jwXE64zMiVdy0An8l/CqOsRRv1uErCTE8XI6SShoAmN80Bi2OADc1etONFfb3l69oBNoxsv9gesa7ofxPH2aAzEjsyIr/9kZOBbzIfXiDJ9RfKbUDYHsb6Ltz4znSlQObajb08TxBQ+4UeX8PNeDKY78xenyz3Dmx0od9Q5/3po1omKUQ+NvGKcjskOIW+vYPXmKR3kkcr1pxjniNR1Xj+FiG+KzBa+3OelEgkDc+isi4kIvgiJr0ej5bqof3/6wusr7oRfXemUJKnzLLocbtolACxunVDTme9XJj4OBeMzUnBa+ya+o8XSRqPG5gjXyYPKpTXwUpN2CvgoNhuoVjoty57tJTv3w4cN2CId6zIIWjBxa720jcmudOjREYj1CnaT4BTF+IQqlmkvDYVa9xs+fPg+MBjh8Vi634vWQhd4hGWcW9KCLkCLvlrg4TrVwXHiT+BtaKoUijguaherl1D5LNXwxFEWFGTi8BOlrvfjR+XAT7VhMPPsstyLf5zQVQpOstnA+G7T3sOx21QwC26Ko2K9xREaRnKewTlrqCVBfLgLvVolx+uGF8FuQcMCpHhhl9uzt7PhdwA4JJxIj1ykAvlQ+4MwNFWazXUEvp0GcrRFghygOTcDEJm2BLlun7iMOhexQx5O4SIswqtCbdlj4Ju9TByPn05HvGtHCLAX79OFGobCxcToGLGUQeAgjedInLpGIIm/KBI74n1TWHXMqgnWhhMPceyTRKPKQLaSVUmA1/xfGkfcMZP404tKo4VntB67c2ery0DF+69yGCQyDCC0RmircJ1a8/ESAVQNYH5ebyesUxZlF4KFnBeTtS9XQ2/Cc3WoOT6vyMThsh0YT+riF/Q4nbYRd61l0UAsAI6+WFhUKvAYdQdy5ZWGo7a6yp7tC5bgT1a3bpy+VNrManLE1fBN+naklNlxuVrDiqC2p/bGnOXU8CwCzURNYIsDYuw3AcRPY7RSdvBF93Dv56dl7wiuVquo0UDL28IZPHdbdV6QBcs82+eGGbQfyNPunzuq8j8A4qHQEtxhBgQESJHYCOxU3FoA33P7nULf02IL5kDH5Nc6tZawhumBcJnG57nhEDL8O1SW+6A73iYHZPody2xD5DkyW0HqO20J3cWq3Qf3wmL7qE/Inh4e6s17vFgyoxpjQ/59ZtIFv8ijhl+MyeYP1yaf8ePligu9wmgGcZgUD+Hy3tK0GzKxHfOKE7OKwfmXdjHhplvBuB8POQRkcP/paXJ6/Kz73PAd3JD2o80OYYKEQ4MtPXcGwcJf5IHvHHY4RN58RRcU4VQc5wPSLSCDz1tUvgZmaPHw5Lu/pxfEbmq99R6cJov8Y+kQMYJbb5Q0Ld0MZTTcilh10oCVRGc9X60a7xAjQQHMFw8Ml4F2hE2JN4JvwLEj4/oXUUtgkUI4YkqAXF6GJZt53GWsdTAwjkjhfI9/7dL6bzagcFWTCZDW4Tsdy64QJvG+4FOyebESYzGvSi2IDQ2NDVdP7LhfmqrE7RbcJHDc9dN4QNSER4NYnMlgt7O6iIgKGIM1Gmvllt6PYNI9T0+/BjAEFhoMY1ff/ptydgTOQqQ0q7jqB14U/KrzfWJDhMsGehe4kPj3mLzkKPDIqXTfbrVFFFK0X7jm0ntvVHLkXnZbfBD2AOwNeFma8uoDJIDPOfovYVxLvi5AsQLqgTzJBGtRs/lO0mzv7F2Bi6dIppW4ZDMxEHNeGJ9y3ntbl207NTxwQ42zhrJIYB7lUfKz3Ehsb8sUyfsh+1YUJTbED84qCfXXXi52/4FlOwo4AozS6jQ8qMfCZ+V1ISKwLOZ8WJGMe3CPGkVLVyAP0nSuQYL929V7+5d9eq7X0RsQ2G2SO+gRgy0gQYvSR/XCWfyryPH/5iQzoprqkZDMZ4tMOxLTx6YCDDb676Wh+Oq/3V/HKf1rHkbTLKBCHZsmUCQq8FGblR55YIf1MBaY4aacJdhwV0JJi4YLnuU84YT9Ke4LUDBHEHoyI0K96DHHRa6UTtm+7Ne8+Ig4pUT88PDvYu/9VvEpxMIl52grN+UVobOB0SHACFvD8BGBTwunEPs1urQeoW3cNgI3ZT8TC2M8GvJwrPz+w9Gp6x8MnUZt3t/3BW3TbIRWm+hsjodjYkC82MS7bNtuZ1JtgEIojavCR7ZPtF4LEnfNPUQ70wGxT+8JIzAEp8x7zXWzMmxMurUM7nr295Z2d29v9J1VHy+ohcBY3NL1cgkwt3iJxOW1JeP05CadHlcqZYfH6qd9/gINAm5tFF/Hw8tN5txH6oMpG5h4zeykd+WTkawW6yP5lkyTdAy2myxieGaLg8EA22suWIoRJl9vcLEB/mtGhRicQYGfj+EfvWEDe4jgwrxaI/I0FIPc3oZvG/0O9kk6I6bUY8XAaF/GqoTzpvYTGRs2My+lE+om3+TvKMhBf4+JL/TdSFvc3lwHykHREwzjPMQ+V9/r6kWe7xMIwRYaJcHHaCL0Jr0AvK4nL6UTC1Vx98ui3y3v3P8JM89NT/8HeZvFZgrv562tYZTV2gX3oDN4f62rb8J/+QCiPCeX19erj43bcLNdRnLD6o4jLbnSv6iPAMyBh4tQOxNGowgt+v2dv07zs5sGZ//QQLvneeJRjLGBA+FNMnN5ONhgiM8Tf/s/N5T3aC2elju8P7x3Q89hbdO2E3LZKfHVrl3RoCjgtmInJLALnsbFx7Se1FKZwkvESZ8IHdOT14KM7rwtXfrwQ62aN3gfLn/nJo71PHFIi6NU2LWeYDsrjNX+c8Fsvh33MPAHdxh/g//j1ZZd408toAzWhEeDF8IxKvbBeWN+408f6Pq3rjV2TXDYT58Vl04Mc00fDZ7vGafSRZRYgyaiV8xpYHvmEEeDu+O34s2V7mEJF+NNS9IGDCcEmMCyLuhYma/FeHIMcv3zm8XiT5nHXGbIkm8CpqRi6t+dZMqtGSA6sPs8bX+3skktfKckYAX6kkoAulPhFYSLwrxeZ+Msls83TIOig25bxRvPXL3w38zj6mUh49fkPbQ9yZRLoFKUKwIwu+wwv4VPla35Sld8QH+NfK5lVtNUB77jxtlJ2qXPy11CFxce49aHx9wGPnURl/QBThWJVTWs2oaFE/XAQBueu+X3b/dzuHZwekIeLf71sYzA7dAJnclVUZ/wlC8czLCri2th8AHrkNNm1HcEHbne3SozGQhrf0JQIEw8uMkY3VVxWr9Pz4LtPeUz8YISerFj5wa2IiTKGK6POwJzmreJykqhTzbxccHFIHJcywIK7RrZccn+e280S+/0VnHAbFOHVwavNMMYcJRgtkONQyaHFMIAlvjjlAKtwYmjWJFKV4NK4s4Fss9FLA92F825alqjzZWA1A3EFR58faJ4RwEPWuUxut22MKsFS41gWQjMTn86bI6EL4T/DGCidvwzzZmDe4rKfKsIF9kAcdOyBc9+YwwpGlkiaB/BV0kFgehgetFTKKdjXbZdMyTWytRp3nFJLn8tmpnYpNcDAkPxY2RqpePm3gxr5SgYSgGWBxeVphy672TdoxlUnMA6kPzpR0Kn9fO040CZD9w9ZOfMc8LyLV052q2bazEalhwbMNwnFnZ2B2GDKz07/FMeFicu84KW+9dGyCXCpbct5pJ14ajJy56RTtV0qYfvAg/HFtut7JSev80m0ZJdmTcUfxDVOyraVNvRN+LBvgnHuyAE5BVhrsy4wZpPF9Qat20aWj50n5CxUdtlxQMK3Ob9tH+IssJBqH5UbVu4BvI4LhHa7MbP/m4tK7TJM9GNI+u4EngkH2Yzc3Dgd4Vpghoz6XLiAc9b13/OOy2e4cmT+EUeOLEXA6ywOVdksqkWGi5qto1rZzKrZa9kuKky0NvKCxAhmQ1WrcD1GDQXDr5xTaGBydgjUe59g4dPekOqlinAW87YbddGtiFhkNe64IVWEg8Eii0R+UTXrMGccvhuuuni7ZbMFyae4ZKzcwOcMLdAVl3bvJYwheTfqaTBvEcwQeqIIU4j7B+JxTTYNpeINQMKOO8oSZlieR5tMsrM/1lhDQdcOkUPea8dHYWWbyXubgG6uduzhAbdNCM24p4HNhFfichP68rK4TBpGgeaJIgiXBcww/sNf34vHQ9lVIBwFHimCcUvi1GoOMjuvf7SOagqNC4HrgX1MA96qmXaNWP59JV2/bWoqeDSjr4oxeTOhuzMRnQNRGXZtRxIDN5kaHw6Hg9rYwRIYZD6uOG4KEoHXrNmHLO8CdrePksQGnEnN+d2SyXsmwrSMs7/u3Z6JLbzNO2PlCWPycneHovBAeFV5gE3oTVEeL7YVLV60SHEoK2OWCzxaS3E1yfIud0PNXhKfxMPMas/Na6ineGtNitkUj+BG4IQXTOAF5IWaBPYtwgLmuKqRfkH/hSZ/rdAaUnCuzaeWm69J1pGUreCBfTTXJRlo37msP1mOTZw6gmuI2PyisVJmFhKJkLcujto4AxeW1sOoFSri/fCrwCpM9EEzOTgMy7GafShrRYehQteB4RxUzMTmrzXXN8tjTcO7AAawooi1Rg2GKXB+KghO7AcyssngVgA1rZaerIhxXLnUzaJJ2J6xIImQIN/PA8c6xqoZHYb2YleFSP+aPgD9qpS0peMNBH6ZZwfDDnGliSHebM4AhjZzhoHBOR4msyIvKuKQDPhrX8HlspRXf3SsulWIIgLxqHUkR19zYOh8iFw3VmQfXctJdx/QpAHmF3YwgKl1Ndhgo7YbI+4VK3otT4Fvpmbj3CYZOtZRD6iIC+yb5Afay7iNcpZW/4CThNrpl74NjLnxXYAdwrIVkw16NssoaEdRFC4U6gwGHQQl2z1IUY2GljqaTl3Jk1EZZir8TvXWyTg9g1PwALiWvsO+9GdZVdwZAWdVGu+aqUUdd0ajFzuStSZQSjHwcgd9yblScLcMC0yjzq8Zq3LML5Fn6GUtA6txY0k2swQGxmkMiTsArhFFkOEvz7XLwBpnrsvmOJhujXMDq1bd15xrFtEo3prjiNLvKS5a4AVfyNSik4pzATpDcsYKjwZ+a0U6n9o8pROHKDAo4p54IBdwyZiqmCWd6jBftWpHr5oTJ4XAxqql50oWowPbH0d1QON/ikwMvCf2iFObMSNdTbur0FFJKgmZjB3cjcVfc24lmVtbtbr47sGdBFymwjAXCSkv4EJdhYfSO9ILn0ED95gHmhmigafN5djMdI2hczTmI3eQMKAieBKpXAbmJnr0yCmKh+lzTuvhcpLeCzDnXZI9BmrRl4vS69KUAquNzxxXDDMrmUAzbUwmC2BYph2vbNwVhksPkzotfiVDHaEnigg8r4gUVFaipmdVY/gMhd6zmMDwVZuFdT2GJL5TvWXenDEWwCwcZ1/emZtGGKtps0+Biwdk2kyk6TLVOdIw2nO4u2XquiepxuEysM2a7NImKDWwvRAbgKusueAaN2YiszyMhUjWCvzumCKKtzBKB1sCEHM6FUE8/TOKOM+Wu2Zj4q43jholy1pwdjotpBMFojIaOD9rLT1hvst4dallzKkA23p57PH5pebk1VL0NtgfjbMuz2C/vRGbzKZxqINRXBLGNvXTt506TxJXaFWFAO6jQp8LV1fgkiWExJIks+nbZZpkkkRtBRb3XLJkzxTQMBOJXpqdzWdF0hutxzWXhakibs2V2SMBJsRndxnsgCz2XnBqMHuGWKxMZnU7XCE8poOTkCYJaLtadfROw6J7kgqv4D0M4Glo0jZgdwBz/Ir0UN2FJEV7oghonjK4UqNBlhMky/MJjBGud0tz3JzB2UVOUsrlqnu0I2tbFDHLLk6rnB2jgWfDKwq8DQM4r8p6BCJjy55qsLxB9sFg6B4ptiISbNdeBgGbhtQPXRUMzUlqFMU015pUq+MDXnj5bNIA1WPPD9XAlFYw8OuwCxgiHQOLDyRlyzHx4PB+n+6mAB1pAEzzvk2RSWbJGocq6Q6rEqfGSPTNGus0qPUmclrO+4CuKfjqyNJyAvIZaN7P5T/ishZY04WTlPIw5HUHy9aAayvtmDZQOb03BolihhHu+Sy0COyyg04tUu6WHaU6YeyJVNX9/TujwVMRz74yTgcDYGdkEIeXSYxz7y+BQ0jQpoclNLhVWss9EaVyCmNbE1YcEGCPWCTv3+p+HMOEvtszP8zuh8n9P9tjXCJ/JU4cLaOd0r+Swab0qCVckT2MMj5c4x6EwLFkNELnlmDXDuhK0ktEsfKATz+Z0Fmpn+KqAhif/V+w6ALXwM3Ps+wRGaUgywB+hiE8MOTt8v2PMJBUr8Aa3BZ/6L+/dT/sPkwWgMnb6brj6B0Me/7oP6ScsIPbFeyQCD6BwzneYN9Vn4StEjZobjPIQFKxAGuvddzUysgge4OjVlr8DSUBg3d0Co81hHcBm8bBOpRAc2wItLh/ewBTBa7Q+V6K75c34MX/FV48Gf3DneY6FJSEEdQn6Q6BXcF8JHPrO4DhX7CDAJlFpHs5zdjfQu51cDvTr3LjQtbW0ZBuGQgbqJEdh8ZZ987q73FbRJy9LcFaf9g2gzwfbKxFDErinLFxH6Zm0HteC7Gv3+JGwGT5ctRpYbodIDR56M4lXobTZHtbDhm2qqt1OnRvQMHc7xT3DYU9iox9AiVI6Rvt6oRhZWD14y60LYHtk00aYconVHDIddn+JWkrmamOQlMtHOsY2LtD485OE4DJBpGQ9nABWpPL7Qa6M83RfTJe8BY4fNDwNpvPjH/vL5/9SlnJ9hN0RwLcRClWzRm7NmJjNGfsj4ktrxr73fSfDdSlWbIld9hHZNJ3A2O/4DSLX8FO1vYurHV6gNrfhuVRJWa8BGA9GS7TKr7g8G/PfkgQDVisUdhHqW15xEYpl4OICfppp+heUbXOu59mjb3Cl2ZmZhfyPhhqYVfC+Bf8Izi2iBU2OYWFdDKZ0hmSaJTvkhVlD1/38E7fBFvUUdarvsmKqNXYhALhtETUe+mbNvZgh83YzfWpZEeJlfBs3rnrubN/eApXGaCzANrz5LlRAPw3EcN8B/D27w1WhagT9855hpWUapLkaxLuaYisc4uLjuWeZIOGlSc70zqWRcy9xQgSiSFmkmZ4GF9jk6e7kFVY+/8Ckwt+NL0T7ONKNGCwll5gRdwGxb38iNuYT7m3VUNgauGpV1jyk4BxEjxyVfWngZ7RejBMX6eFLBGyvC/s2YHu/lKSDB/6dVaHdS9XJu+hDGseWBY1/PyOdjCAK8veZ944uLrHoV3Qs7Fraxx3ae4YafZAlRpfZXXiohqmnv3VCE7tTtg2ZxFm24Um8zY1zdhd1djmNJfc7WLSnTLbNzj42q7+BlYo7ZKJOx0OT+X/7v2HbzBx49xi1fW7pjcA+6z1pufmpmEr1x7pTyKLxtvg9+B/XAL820CpcbMp+k4UxF16YUftpXB46eVtJGGyEuw/yNzpd16AhNjBcUZbX6u9Nj4T9F1aO/s0yrG/tRjGBVyQZ3jp5h/c4Rl24Kupzl4/SD+gn6hXY99iRaZ7GwOy2WUXTf1NzO1k1BD8JfsRcZf+4S2pZ3CXWexMgfxh4Pvuu5W309NBl8j+dcqJjMzJ31LLQAkls/eManfp5j9lD2064jw7FxyroDNjWxOvcJzNDIZ+CboKsDnDtvBX35f/+3Gfrs23N+fDkD6zMPsmP/FXA+RnbTMTaHRo426iWm03qCMxP3fpw98osvTmP3OX8sW52Tnye2Fe+NYiVu78Rx8nufuaSOcN2XMP9s1ImXmPTbuCQXhh8ff49RZ5VEY4uMJyl9KErtInxziO0k69yv9uv/HkFWHOfwRo6YXuVcgrwLSk7Ts1Nfc7/06ZPPFMechM/8ReureTNH5i2f/+PUkdl/59Kv/H+K09xi/tyQcXpr/3vfvTn7gQy4Y42OXI5/v+zRvD2UzN/pF+L9JS+M3Cf3PnLA5jTi3MLYXDf7zfPAW/durNwgL0d5icUzMLC68W8/k//O/2yucn54XffhnZN+BvwN+AvwF/A/4G/A34D1D+A5CtmvRqbXKjAAAAAElFTkSuQmCC";
const DAILY_CONNECT_LIMIT = 150;   // batas tekan connect per user per hari
const MAX_CANDIDATES = 8;          // jumlah proxy cadangan yang dikirim ke app
const AUTO_DISABLE_FAILS = 0;      // 0 = proxy tidak pernah dinonaktifkan otomatis (hanya admin yang mematikan)
const SESSION_DAYS = 30;
// SHA-256 sertifikat penandatangan APK resmi (keystore pidz). APK bajakan yang di-sign ulang sidik jarinya beda.
const OFFICIAL_SIG = "3939f26af33292ab2f9d2da0fbfc3721a3cc3abb6889526d9730cc78d624c378";
// Cloudflare Workers (paket gratis) membatasi CPU 10 ms per permintaan: di sana hash baru memakai 10.000 iterasi
const ON_CF = !!globalThis.__PP_CF;
const PBKDF2_ITER = ON_CF ? 10000 : 100000;
// ===========================================================

const enc = new TextEncoder();
let schemaReady = null;

export default {
  async fetch(request, env) {
    try {
      await ensureSchema(env);
      return await route(request, env);
    } catch (e) {
      try { console.error("ERR", new URL(request.url).pathname, e && e.stack || e); } catch {}
      return json({ error: "server", detail: String(e && e.message || e) }, 500);
    }
  },
};

// ---------- util ----------
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
function page(body, status = 200, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...extraHeaders },
  });
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function b64(bytes) {
  let s = "";
  bytes = new Uint8Array(bytes);
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
function unb64(str) {
  const s = atob(str);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
function randomToken(n = 32) {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return b64(a).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256Hex(s) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function safeEq(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function pbkdf2(pw, salt, iter) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256);
  return new Uint8Array(bits);
}
async function hashPassword(pw) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const h = await pbkdf2(pw, salt, PBKDF2_ITER);
  return `p1$${PBKDF2_ITER}$${b64(salt)}$${b64(h)}`;
}
async function verifyPassword(pw, stored) {
  const p = String(stored).split("$");
  if (p.length !== 4 || p[0] !== "p1") return false;
  const h = await pbkdf2(pw, unb64(p[2]), parseInt(p[1], 10));
  return safeEq(b64(h), p[3]);
}
// Workers gratis (CPU 10 ms): hash lama 100.000 iterasi tidak bisa dicek (permintaan dihentikan Cloudflare).
// Akun seperti itu diminta membuat password baru (lupa password via email / reset oleh admin). Set WORKERS_PAID=1 kalau sudah paket berbayar.
function hashTooHeavy(env, pass) {
  if (!ON_CF || String(env.WORKERS_PAID || "") === "1") return false;
  return (parseInt(String(pass || "").split("$")[1], 10) || 0) > 20000;
}
const RESET_MSG = "Server sudah pindah, password akun ini perlu dibuat ulang sekali. Buka web lalu pilih Lupa password (kode dikirim ke email), atau minta admin reset password.";
// hash lama (iterasi lebih banyak dari setelan sekarang) diganti saat login berhasil
async function maybeRehash(env, u, password) {
  try {
    const it = parseInt(String(u.pass).split("$")[1], 10) || 0;
    if (it > PBKDF2_ITER) await env.DB.prepare("UPDATE users SET pass = ? WHERE id = ?").bind(await hashPassword(password), u.id).run();
  } catch {}
}
async function hmacHex(key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(msg));
  return [...new Uint8Array(sig)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function clientIp(request) {
  if (ON_CF) { const cf = request.headers.get("CF-Connecting-IP"); if (cf) return cf; }
  const xf = request.headers.get("x-forwarded-for");
  return (xf ? xf.split(",")[0].trim() : "") || request.headers.get("x-real-ip") || request.headers.get("CF-Connecting-IP") || "0.0.0.0";
}
function fmtDate(ms) {
  if (!ms) return "-";
  return new Date(ms + 7 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 16) + " WIB";
}
function dayKey(ms) {
  return new Date(ms + 7 * 3600 * 1000).toISOString().slice(0, 10);
}
async function readBody(request) {
  const ct = request.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    try { return await request.json(); } catch { return {}; }
  }
  if (ct.includes("application/x-www-form-urlencoded")) {
    const f = await request.formData();
    const o = {};
    for (const [k, v] of f.entries()) { o[k] = String(v); if (k === "uid") (o.uid_list = o.uid_list || []).push(String(v)); }
    return o;
  }
  return {};
}

// ---------- database ----------
function ensureSchema(env) {
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, pass TEXT NOT NULL, contact TEXT DEFAULT '', vip_until INTEGER NOT NULL DEFAULT 0, device TEXT DEFAULT '', created INTEGER NOT NULL, banned INTEGER NOT NULL DEFAULT 0, fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS pool(id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, kind TEXT NOT NULL, host TEXT NOT NULL, port INTEGER NOT NULL, login TEXT NOT NULL, pw TEXT NOT NULL, style TEXT NOT NULL DEFAULT 'di', tag_asn TEXT DEFAULT '', tag_cc TEXT DEFAULT '', enabled INTEGER NOT NULL DEFAULT 1, fails INTEGER NOT NULL DEFAULT 0, uses INTEGER NOT NULL DEFAULT 0, last_used INTEGER NOT NULL DEFAULT 0, last_ok INTEGER NOT NULL DEFAULT 0)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS logs(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, user_id INTEGER, username TEXT, pool_id INTEGER, label TEXT, kind TEXT, req TEXT, result TEXT)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS daily(user_id INTEGER NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id, day))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS rl(key TEXT NOT NULL, ts INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS emails(user_id INTEGER PRIMARY KEY, email TEXT NOT NULL, ekey TEXT UNIQUE NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS otps(id INTEGER PRIMARY KEY AUTOINCREMENT, purpose TEXT NOT NULL, user_id INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL DEFAULT '{}', salt TEXT NOT NULL, hash TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS wsess(hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT NOT NULL DEFAULT '')`),
      // indeks: tanpa ini DELETE/SELECT di logs dan rl membaca SELURUH tabel tiap permintaan (menghabiskan kuota baca Turso)
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_logs_ts ON logs(ts)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_rl_ts ON rl(ts)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_rl_key ON rl(key, ts)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, username TEXT NOT NULL, days INTEGER NOT NULL, price INTEGER NOT NULL, ts INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending')`),
    ]).then(() => migrate(env)).catch((e) => { schemaReady = null; throw e; });
  }
  return schemaReady;
}
// kolom/tabel tambahan untuk database lama (dijalankan sekali; ditandai di kv schema_v)
async function migrate(env) {
  const v = parseInt((await env.DB.prepare("SELECT v FROM kv WHERE k = 'schema_v'").first())?.v || "0", 10) || 0;
  if (v >= 19) return;   // v15: referral+koin; v16: anti-nuyul; v17: catatan koin; v18: batas data harian per-user; v19: reseller. Semua ALTER di-try/catch jadi aman dijalankan ulang.
  for (const q of [
    "ALTER TABLE sessions ADD COLUMN device TEXT DEFAULT ''",
    "ALTER TABLE sessions ADD COLUMN dname TEXT DEFAULT ''",
    "ALTER TABLE sessions ADD COLUMN ip TEXT DEFAULT ''",
    "ALTER TABLE sessions ADD COLUMN created INTEGER DEFAULT 0",
    "ALTER TABLE sessions ADD COLUMN seen INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN dname TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN blocked_dev TEXT DEFAULT ''",
    "CREATE TABLE IF NOT EXISTS devlog(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, ts INTEGER NOT NULL, device TEXT DEFAULT '', dname TEXT DEFAULT '', ip TEXT DEFAULT '', what TEXT DEFAULT '')",
    "CREATE INDEX IF NOT EXISTS idx_devlog_user ON devlog(user_id, id)",
    "ALTER TABLE sessions ADD COLUMN revoked TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN kicked_dev TEXT DEFAULT ''",
    "CREATE TABLE IF NOT EXISTS chat_msgs(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, from_admin INTEGER NOT NULL DEFAULT 0, body TEXT DEFAULT '', file_id INTEGER DEFAULT 0, ts INTEGER NOT NULL, read_user INTEGER DEFAULT 0, read_admin INTEGER DEFAULT 0)",
    "CREATE INDEX IF NOT EXISTS idx_chat_user ON chat_msgs(user_id, id)",
    "CREATE INDEX IF NOT EXISTS idx_chat_unread ON chat_msgs(read_admin, from_admin)",
    "CREATE TABLE IF NOT EXISTS chat_files(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, mime TEXT NOT NULL, data TEXT NOT NULL, ts INTEGER NOT NULL)",
    // pemakaian data (dilaporkan app): total per akun + per hari
    "ALTER TABLE users ADD COLUMN used_bytes INTEGER DEFAULT 0",
    "CREATE TABLE IF NOT EXISTS usage_daily(user_id INTEGER NOT NULL, day TEXT NOT NULL, bytes INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id, day))",
    // port lengket yang sedang dipakai seseorang: tidak dibagikan ke orang lain (kalau dipakai ulang, provider mengganti IP-nya)
    "CREATE TABLE IF NOT EXISTS port_lease(acc_id INTEGER NOT NULL, port INTEGER NOT NULL, user_id INTEGER NOT NULL, until INTEGER NOT NULL, PRIMARY KEY(acc_id, port))",
    // alasan gagal terakhir per akun pool (dilaporkan app) -> admin tahu akun mana yang bermasalah
    "ALTER TABLE pool ADD COLUMN last_err TEXT DEFAULT ''",
    "ALTER TABLE pool ADD COLUMN last_err_ts INTEGER DEFAULT 0",
    // v8: login Google, bonus dari admin, catatan pembelian/penambahan VIP
    "CREATE TABLE IF NOT EXISTS gauth(sub TEXT PRIMARY KEY, user_id INTEGER NOT NULL, email TEXT DEFAULT '', ts INTEGER DEFAULT 0)",
    "CREATE INDEX IF NOT EXISTS idx_gauth_user ON gauth(user_id)",
    "CREATE TABLE IF NOT EXISTS bonus(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, ms INTEGER NOT NULL, created INTEGER NOT NULL, until INTEGER NOT NULL DEFAULT 0, target TEXT DEFAULT '', n INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1)",
    "CREATE TABLE IF NOT EXISTS bonus_user(bonus_id INTEGER NOT NULL, user_id INTEGER NOT NULL, claimed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(bonus_id, user_id))",
    "CREATE INDEX IF NOT EXISTS idx_bonus_user ON bonus_user(user_id, claimed)",
    "CREATE TABLE IF NOT EXISTS vip_log(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, ts INTEGER NOT NULL, ms INTEGER NOT NULL DEFAULT 0, src TEXT DEFAULT '')",
    "CREATE INDEX IF NOT EXISTS idx_vip_log_ts ON vip_log(ts)",
    "ALTER TABLE orders ADD COLUMN paid_ts INTEGER DEFAULT 0",
    // v9: APK diunggah dari web admin, disimpan per potongan 1 MB (base64)
    "CREATE TABLE IF NOT EXISTS apk_parts(id TEXT NOT NULL, n INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(id, n))",
    "CREATE TABLE IF NOT EXISTS music_parts(id TEXT NOT NULL, n INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(id, n))",
    "CREATE TABLE IF NOT EXISTS suggestions(id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER, uname TEXT, body TEXT, ts INTEGER, seen INTEGER DEFAULT 0)",
    "CREATE TABLE IF NOT EXISTS app_sigs(sig TEXT PRIMARY KEY, n INTEGER DEFAULT 0, last INTEGER, ver TEXT)",
    // v10: bayar QRIS otomatis (nominal unik per pesanan + catatan uang masuk dari app Pantau Notif)
    "ALTER TABLE orders ADD COLUMN pay_code INTEGER DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN pay_total INTEGER DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN pay_exp INTEGER DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN pay_shown INTEGER DEFAULT 0",
    "CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)",
    "CREATE TABLE IF NOT EXISTS payamt(total INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, exp INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS paylog(id TEXT PRIMARY KEY, ts INTEGER NOT NULL, amount INTEGER DEFAULT 0, order_id INTEGER DEFAULT 0, text TEXT DEFAULT '')",
    "CREATE INDEX IF NOT EXISTS idx_paylog_ts ON paylog(ts)",
    // v11: akun tambahan (pembeli memesan akun baru dengan username + password pilihannya sendiri)
    "ALTER TABLE users ADD COLUMN owner_id INTEGER DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN for_uid INTEGER DEFAULT 0",
    "CREATE INDEX IF NOT EXISTS idx_users_owner ON users(owner_id)",
    // v12: promo - bonus masa aktif yang ikut pesanan (masuk saat lunas)
    "ALTER TABLE orders ADD COLUMN bonus_ms INTEGER DEFAULT 0",
    // v15: referral + koin. ref_code = kode milik user; ref_by = id pemilik kode yang mengajak user ini;
    // ref_done = 1 setelah hadiah referral dibayarkan (saat user ini pertama kali beli); coins = saldo koin.
    "ALTER TABLE users ADD COLUMN ref_code TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN ref_by INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN ref_done INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN coins INTEGER DEFAULT 0",
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_refcode ON users(ref_code) WHERE ref_code <> ''",
    // v16: anti-nuyul. ref_pending = sudah beli, hadiah menunggu validasi saat login app; reg_ip = IP saat daftar;
    // ref_used = device/IP yang sudah pernah memicu hadiah (sekali pakai); ref_earn = batas koin per pengaju per hari.
    "ALTER TABLE users ADD COLUMN ref_pending INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN reg_ip TEXT DEFAULT ''",
    "CREATE TABLE IF NOT EXISTS ref_used(tag TEXT PRIMARY KEY, ts INTEGER)",
    "CREATE TABLE IF NOT EXISTS ref_earn(ref_id INTEGER, day TEXT, n INTEGER, PRIMARY KEY(ref_id, day))",
    // v17: catatan koin untuk admin -> kind 'earn' (dapat koin dari ajakan) / 'redeem' (tukar koin jadi jam).
    "CREATE TABLE IF NOT EXISTS coin_log(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, user_id INTEGER NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, note TEXT DEFAULT '')",
    "CREATE INDEX IF NOT EXISTS idx_coin_log_ts ON coin_log(ts)",
    // v18: batas pemakaian data harian per user (MB). 0 = ikut batas global (kv app_daily_mb). 0 global = tanpa batas.
    "ALTER TABLE users ADD COLUMN day_mb INTEGER DEFAULT 0",
    // v19: reseller. Reseller punya saldo (rupiah), bikin/perpanjang akun pelanggan pakai saldo (harga per jam/hari diset admin),
    // top-up saldo lewat payment gateway yang sama (webhook pantau notif). orders.reseller_id>0 = order top-up saldo.
    "CREATE TABLE IF NOT EXISTS resellers(id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, pass TEXT NOT NULL, saldo INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, banned INTEGER NOT NULL DEFAULT 0)",
    "CREATE TABLE IF NOT EXISTS rsess(hash TEXT PRIMARY KEY, reseller_id INTEGER NOT NULL, expires INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS rs_tx(id INTEGER PRIMARY KEY AUTOINCREMENT, reseller_id INTEGER NOT NULL, ts INTEGER NOT NULL, kind TEXT NOT NULL, amount INTEGER NOT NULL, saldo_after INTEGER NOT NULL, note TEXT DEFAULT '')",
    "CREATE INDEX IF NOT EXISTS idx_rs_tx ON rs_tx(reseller_id, ts)",
    "ALTER TABLE orders ADD COLUMN reseller_id INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN reseller_id INTEGER DEFAULT 0",
  ]) { try { await env.DB.prepare(q).run(); } catch {} }
  await env.DB.prepare("INSERT INTO kv(k, v) VALUES('schema_v', '19') ON CONFLICT(k) DO UPDATE SET v = excluded.v").run();
}
// catatan perangkat per akun (login, ditolak, dikick). Disimpan 40 terakhir per akun.
async function devLog(env, uid, device, dname, ip, what) {
  try {
    await env.DB.prepare("INSERT INTO devlog(user_id, ts, device, dname, ip, what) VALUES(?,?,?,?,?,?)").bind(uid, Date.now(), device || "", dname || "", ip || "", what).run();
    if (Math.random() < 0.2) await env.DB.prepare("DELETE FROM devlog WHERE user_id = ? AND id NOT IN (SELECT id FROM devlog WHERE user_id = ? ORDER BY id DESC LIMIT 40)").bind(uid, uid).run();
  } catch {}
}
// sesi tidak berlaku: bedakan "dikeluarkan admin" (app wajib login ulang manual) dari sesi biasa yang habis
async function authFail(request, env) {
  const m = /^Bearer\s+(.+)$/i.exec(request.headers.get("authorization") || "");
  if (m) {
    try {
      const r = await env.DB.prepare("SELECT revoked FROM sessions WHERE hash = ?").bind(await sha256Hex(m[1].trim())).first();
      if (r && r.revoked) return json({ error: "kicked", detail: r.revoked === "block" ? "HP ini diblokir admin." : "Kamu dikeluarkan admin. Login ulang pakai password." }, 401);
    } catch {}
  }
  return json({ error: "auth" }, 401);
}
const kickedList = (u) => String(u.kicked_dev || "").split(",").filter(Boolean);
const blockedList = (u) => String(u.blocked_dev || "").split(",").filter(Boolean);
async function touchSession(request, env) {
  const m = /^Bearer\s+(.+)$/i.exec(request.headers.get("authorization") || "");
  if (!m) return;
  try { await env.DB.prepare("UPDATE sessions SET seen = ? WHERE hash = ?").bind(Date.now(), await sha256Hex(m[1].trim())).run(); } catch {}
}
let lastRlClean = 0;
let lastLogClean = 0;
async function rateHit(env, key, limit, windowMs) {
  const now = Date.now();
  if (now - lastRlClean > 600000) { lastRlClean = now; await env.DB.prepare("DELETE FROM rl WHERE ts < ?").bind(now - 24 * 3600 * 1000).run(); }
  const r = await env.DB.prepare("SELECT COUNT(*) AS c FROM rl WHERE key = ? AND ts > ?").bind(key, now - windowMs).first();
  if ((r?.c || 0) >= limit) return false;
  await env.DB.prepare("INSERT INTO rl(key, ts) VALUES(?, ?)").bind(key, now).run();
  return true;
}

// ---------- user auth ----------
async function authUser(request, env) {
  const h = request.headers.get("authorization") || "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  if (!m) return null;
  const hash = await sha256Hex(m[1].trim());
  // cache singkat di memori: app memanggil berkali-kali per pencarian, tidak perlu query sesi tiap kali (hemat CPU/DB)
  const c = authCache.get(hash);
  if (c && c.t > Date.now() - 15000) return c.row; // 15 dtk: kick/VIP habis cepat terasa di semua server
  const row = await env.DB.prepare(
    "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires > ? AND (s.revoked IS NULL OR s.revoked = '')"
  ).bind(hash, Date.now()).first();
  if (!row || row.banned) { authCache.delete(hash); return null; }
  if (authCache.size > 2000) authCache.clear();
  authCache.set(hash, { t: Date.now(), row });
  return row;
}
const authCache = new Map();
let poolCache = { t: 0, rows: null };
function poolDirty() { poolCache = { t: 0, rows: null }; authCache.clear(); }

// ---------- cadangan data ----------
// Disimpan di luar database: dikirim ke email admin, jadi tetap ada walau Turso kena limit atau akun diblokir.
const BACKUP_TABLES = ["users", "emails", "orders", "pool", "kv", "gauth", "bonus", "bonus_user"];
async function buildBackup(env) {
  const tables = {};
  for (const t of BACKUP_TABLES) tables[t] = (await env.DB.prepare("SELECT * FROM " + t).all()).results || [];
  tables.kv = (tables.kv || []).filter((r) => !String(r.k).startsWith("di_")); // token DataImpulse tidak ikut cadangan
  return { app: "proxypidz", v: 1, ts: Date.now(), tables };
}
async function maybeBackup(env, force = false, gapMs = 3 * 3600 * 1000) {
  try {
    if (typeof env.sendMail !== "function" || !env.BACKUP_TO) return false;
    const now = Date.now();
    const last = parseInt((await env.DB.prepare("SELECT v FROM kv WHERE k = 'last_backup'").first())?.v || "0", 10) || 0;
    if (!force && now - last < gapMs) return false;
    const data = JSON.stringify(await buildBackup(env));
    const d = new Date(now + 7 * 3600 * 1000).toISOString().slice(0, 16).replace("T", "-").replace(":", "");
    await env.sendMail({
      to: env.BACKUP_TO,
      subject: "Cadangan Proxy Pidz " + d,
      text: "Lampiran berisi cadangan data (user, email, pesanan, pool proxy, pengaturan). Simpan email ini. Pulihkan lewat Admin > Cadangan > Pulihkan.",
      attachments: [{ filename: "proxypidz-" + d + ".json", content: data }],
    });
    await env.DB.prepare("INSERT INTO kv(k, v) VALUES('last_backup', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(now)).run();
    return true;
  } catch { return false; }
}
async function restoreBackup(env, text) {
  let j;
  try { j = JSON.parse(text); } catch { return "File cadangan tidak terbaca."; }
  if (!j || j.app !== "proxypidz" || !j.tables) return "Ini bukan file cadangan Proxy Pidz.";
  let n = 0;
  for (const t of BACKUP_TABLES) {
    const rows = Array.isArray(j.tables[t]) ? j.tables[t] : [];
    const stmts = [];
    for (const r of rows) {
      const cols = Object.keys(r || {}).filter((c) => /^[a-z_0-9]+$/.test(c));
      if (!cols.length) continue;
      const vals = cols.map((c) => (typeof r[c] === "number" || typeof r[c] === "string" || r[c] === null ? r[c] : String(r[c])));
      stmts.push(env.DB.prepare("INSERT OR REPLACE INTO " + t + "(" + cols.join(",") + ") VALUES(" + cols.map(() => "?").join(",") + ")").bind(...vals));
    }
    const CH = ON_CF ? 300 : 40; // Workers: maks 50 panggilan keluar per permintaan
    for (let i = 0; i < stmts.length; i += CH) await env.DB.batch(stmts.slice(i, i + CH));
    n += stmts.length;
  }
  return "Dipulihkan: " + n + " baris.";
}

// ---------- routing ----------
async function route(request, env) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method;
  env._origin = url.origin;
  try { env._promo = await loadPromo(env); } catch { env._promo = null; }
  try { env._music = await loadMusic(env); } catch { env._music = null; }
  try { env._tutor = await loadTutor(env); } catch { env._tutor = null; }

  if (p === "/cron/backup") { await maybeBackup(env); return json({ ok: true }); }
  if (p.startsWith("/admin")) return adminRoute(request, env, p, method);

  if (p === "/logo.png" && method === "GET") {
    return new Response(unb64(LOGO_B64), { headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" } });
  }
  if (p === "/" && method === "GET") {
    const wu = await webUser(request, env);
    if (wu) wu.chatNew = await chatUnreadUser(env, wu.id);
    return page(homePage(env, "", 0, wu));
  }
  if (p === "/daftar") {
    if (method === "POST") return webRegisterStart(request, env);
    if (await webUser(request, env)) return new Response(null, { status: 303, headers: { location: "/akun" + (url.searchParams.get("plan") ? "?plan=" + (planNum(url.searchParams.get("plan")) || "") + "#beli" : "") } });
    return page(registerForm("", { plan: planNum(url.searchParams.get("plan")) || 0, ref: String(url.searchParams.get("ref") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) }, env));
  }
  if (p === "/masuk") {
    if (method === "POST") return webLoginStart(request, env);
    return page(loginForm("", { plan: planNum(url.searchParams.get("plan")) || "" }, env));
  }
  if (p === "/otp" && method === "POST") return webOtpVerify(request, env);
  if (p === "/google" && method === "POST") return webGoogle(request, env);
  if (p === "/google/daftar" && method === "POST") return webGoogleSignup(request, env);
  if (p === "/google/tautkan" && method === "POST") return webGoogleLink(request, env);
  if (p === "/lupa") return method === "POST" ? webForgotStart(request, env) : page(forgotForm());
  if (p === "/lupa/reset" && method === "POST") return webResetDo(request, env);
  if (p === "/keluar" && method === "POST") return webLogout(request, env);
  if (p.startsWith("/apk/") && method === "GET") return apkDownload(env, p);
  if (p === "/unduh" && method === "GET") {
    const wu = await webUser(request, env);
    if (!wu) return goLogin("");
    const paid = await env.DB.prepare("SELECT id FROM orders WHERE user_id = ? AND status = 'paid' LIMIT 1").bind(wu.id).first();
    const apk = await apkUrl(env);
    if (!apk || (!paid && !(wu.vip_until > 0))) return new Response(null, { status: 303, headers: { location: "/akun" } });
    return new Response(null, { status: 302, headers: { location: apk, "cache-control": "no-store" } });
  }
  if (p === "/chat" || p.startsWith("/chat/")) return webChatRoute(request, env, p, method, url);
  if (p.startsWith("/bayar/") && method === "GET") {
    const wu = await webUser(request, env);
    const m = /^\/bayar\/(\d+)(\/status)?$/.exec(p);
    if (!m) return gotoAkun("");
    if (m[2]) return wu ? payStatus(env, wu, parseInt(m[1], 10)) : json({ error: "auth" }, 401);
    if (!wu) return goLogin("");
    return payPage(env, wu, parseInt(m[1], 10));
  }
  if (p.startsWith("/bayar/") && method === "POST") {
    const wu = await webUser(request, env);
    const m = /^\/bayar\/(\d+)\/batal$/.exec(p);
    if (!wu) return goLogin("");
    return m ? payCancel(env, wu, parseInt(m[1], 10)) : gotoAkun("");
  }
  // ---- Reseller ----
  if (p === "/reseller" && method === "GET") { const rs = await rsUser(request, env); return rs ? rsDashboard(env, rs, url.searchParams) : rsLoginPage(""); }
  if (p === "/reseller/login" && method === "POST") return rsLogin(request, env);
  if (p === "/reseller/keluar" && method === "POST") return new Response(null, { status: 303, headers: { location: "/reseller", "set-cookie": "rs=; Path=/; Max-Age=0" } });
  if ((p === "/reseller/buat" || p === "/reseller/perpanjang") && method === "POST") {
    const rs = await rsUser(request, env); if (!rs) return new Response(null, { status: 303, headers: { location: "/reseller" } });
    const r = await (p === "/reseller/buat" ? rsCreateAccount : rsExtendAccount)(env, rs, await readBody(request));
    return new Response(null, { status: 303, headers: { location: "/reseller?" + (r.error ? "err=" + encodeURIComponent(r.error) : "ok=" + encodeURIComponent(r.ok)) } });
  }
  if (p === "/reseller/topup" && method === "POST") {
    const rs = await rsUser(request, env); if (!rs) return new Response(null, { status: 303, headers: { location: "/reseller" } });
    const id = await rsTopupOrder(env, rs, await readBody(request));
    return new Response(null, { status: 303, headers: { location: id ? "/reseller/bayar/" + id : "/reseller?err=" + encodeURIComponent("Gagal membuat top-up.") } });
  }
  if (p.startsWith("/reseller/bayar/") && method === "GET") {
    const rs = await rsUser(request, env); if (!rs) return rsLoginPage("");
    const m = /^\/reseller\/bayar\/(\d+)(\/status)?$/.exec(p); if (!m) return new Response(null, { status: 303, headers: { location: "/reseller" } });
    return m[2] ? rsBayarStatus(env, rs, parseInt(m[1], 10)) : rsBayarPage(env, rs, parseInt(m[1], 10));
  }
  if (p.startsWith("/reseller/bayar/") && method === "POST") {
    const rs = await rsUser(request, env); if (!rs) return new Response(null, { status: 303, headers: { location: "/reseller" } });
    const m = /^\/reseller\/bayar\/(\d+)\/batal$/.exec(p); if (!m) return new Response(null, { status: 303, headers: { location: "/reseller" } });
    return rsBayarCancel(env, rs, parseInt(m[1], 10));
  }
  if (p === "/api/payment/webhook") return payWebhook(request, env);
  if (p === "/api/pending" && method === "GET") return payPending(request, env);
  if (p === "/api/settings") return paySettingsApi(request, env);
  if (p === "/akun" || p.startsWith("/akun/")) {
    const wu = await webUser(request, env);
    if (!wu) return goLogin(planNum(url.searchParams.get("plan")) || "");
    if (p === "/akun/order" && method === "POST") return webOrder(request, env, wu);
    if (p === "/akun/bonus" && method === "POST") {
      const r = await bonusClaim(env, wu.id, (await readBody(request)).id);
      return gotoAkun(r.error ? "?bonus=gagal" : "?bonus=" + encodeURIComponent(r.added));
    }
    if (p === "/akun/tukar" && method === "POST") {
      const r = await coinRedeem(env, wu.id, (await readBody(request)).n);
      return gotoAkun(r.error ? "?tukar=" + r.error : "?tukar=" + encodeURIComponent(r.hours));
    }
    if (p === "/akun/google-lepas" && method === "POST") return webGoogleUnlink(request, env, wu);
    if (p === "/akun/sub-pass" && method === "POST") return webSubPass(request, env, wu);
    if (p !== "/akun") return gotoAkun("");
    const q = url.searchParams;
    const gMsg = { ok: "Akun Google berhasil ditautkan. Lain kali cukup tekan tombol Google untuk masuk.", baru: "Akun berhasil dibuat lewat Google. Username dan password tadi dipakai untuk login di aplikasi.", lain: "Akun Google itu sudah tertaut ke akun lain.", lepas: "Tautan Google dilepas. Masuk web kembali memakai username, password, dan kode OTP email." }[q.get("g")];
    const payId = parseInt(q.get("bayar") || "", 10) || 0;
    const payMsg = payId ? await payReturnMsg(env, wu, payId) : "";
    const batal = parseInt(q.get("batal") || "", 10) || 0;
    const tukar = q.get("tukar");
    const msg = payMsg ? payMsg : batal ? okMsg("Pesanan #" + batal + " dibatalkan.") : q.get("baru") ? okMsg(payOn(env) ? "Akun berhasil dibuat dan pesanan sudah masuk. Tekan \"Bayar QRIS\" di kotak pesanan." : "Akun berhasil dibuat dan pesanan sudah masuk. Tekan \"Bayar via WA\" di kotak pesanan, lalu tunggu admin mengonfirmasi.")
      : q.get("bonus") ? (q.get("bonus") === "gagal" ? bad("Bonus tidak bisa diklaim (sudah diklaim atau lewat batas waktu).") : okMsg("Bonus diklaim: masa aktif bertambah " + q.get("bonus") + "."))
      : tukar ? (tukar === "kurang" ? bad("Koin tidak cukup.") : tukar === "gagal" ? bad("Penukaran gagal, coba lagi.") : okMsg("Berhasil! Koin ditukar jadi " + tukar + " jam masa aktif."))
      : gMsg ? (q.get("g") === "lain" ? bad(gMsg) : okMsg(gMsg)) : "";
    return page(await webAccount(request, env, wu, msg, planNum(q.get("plan")) || 0, { who: String(q.get("who") || "").replace(/[^0-9a-z]/g, "").slice(0, 12) }));
  }

  if (p === "/api/login" && method === "POST") return apiLogin(request, env);
  if (p === "/api/me" && method === "POST") return apiMe(request, env);
  if (p === "/api/usage" && method === "POST") return apiUsage(request, env);
  if (p === "/api/lease" && method === "POST") return apiLease(request, env);
  if (p === "/api/chat/list" && method === "POST") return apiChat(request, env, "list");
  if (p === "/api/chat/send" && method === "POST") return apiChat(request, env, "send");
  if (p === "/api/chat/file" && method === "POST") return apiChat(request, env, "file");
  if (p === "/api/email/start" && method === "POST") return apiEmail(request, env, "start");
  if (p === "/api/email/verify" && method === "POST") return apiEmail(request, env, "verify");
  if (p === "/api/bonus/claim" && method === "POST") return apiBonusClaim(request, env);
  if (p === "/api/update") return apiUpdate(request, env);
  if (p === "/api/servers") return apiServers(env);
  if (p === "/api/music") return apiMusic(env);
  if (p === "/api/suggest" && method === "POST") return apiSuggest(request, env);
  if (p.startsWith("/music/") && method === "GET") return musicDownload(env, request, p);
  if (p.startsWith("/tutor/") && method === "GET") return tutorDownload(env, request, p);
  if (p === "/api/connect" && method === "POST") return apiConnect(request, env);
  if (p === "/api/report" && method === "POST") return apiReport(request, env);

  return json({ error: "not_found" }, 404);
}

// Username: boleh huruf besar/kecil, angka, spasi, _ . - (3-24). Tampil seperti yang diketik, tapi unik dan login tidak peka huruf besar/kecil.
const normUser = (t) => String(t || "").replace(/\s+/g, " ").trim();
const USER_RE = /^[A-Za-z0-9_. -]{3,24}$/;

// ---------- API untuk APK ----------
async function apiLogin(request, env) {
  const b = await readBody(request);
  const username = normUser(b.username);
  const password = String(b.password || "");
  const device = String(b.device || "").slice(0, 64);
  const dname = String(b.dname || "").replace(/[^\w .()+\-]/g, "").slice(0, 60);
  if (!username || !password) return json({ error: "invalid" }, 400);

  const ip = clientIp(request);
  if (!(await rateHit(env, "login:" + ip, 30, 15 * 60 * 1000))) return json({ error: "too_many" }, 429);

  const u = await env.DB.prepare("SELECT * FROM users WHERE username = ? COLLATE NOCASE").bind(username).first();
  if (!u) return json({ error: "bad_credentials" }, 401);
  if (u.banned) return json({ error: "banned" }, 403);
  if (u.locked_until > Date.now()) return json({ error: "locked" }, 429);
  if (hashTooHeavy(env, u.pass)) return json({ error: "reset_needed", detail: RESET_MSG + " " + new URL(request.url).origin + "/lupa" }, 409);

  const ok = await verifyPassword(password, u.pass);
  if (!ok) {
    const fails = u.fails + 1;
    const lock = fails >= 5 ? Date.now() + 10 * 60 * 1000 : 0;
    await env.DB.prepare("UPDATE users SET fails = ?, locked_until = ? WHERE id = ?").bind(lock ? 0 : fails, lock, u.id).run();
    return json({ error: "bad_credentials" }, 401);
  }
  if (u.fails) await env.DB.prepare("UPDATE users SET fails = 0, locked_until = 0 WHERE id = ?").bind(u.id).run();
  await maybeRehash(env, u, password);

  if (device && blockedList(u).includes(device)) { await devLog(env, u.id, device, dname, ip, "ditolak: HP diblokir admin"); return json({ error: "blocked", detail: "HP ini diblokir admin dari akun ini. Hubungi admin." }, 403); }
  // aplikasi hanya untuk akun VIP aktif: yang belum/habis VIP tidak bisa masuk
  if (!(u.vip_until > Date.now())) return json({ error: "vip_expired", vip_until: u.vip_until, detail: u.vip_until ? "Masa VIP kamu sudah habis. Perpanjang lewat web, lalu login lagi." : "Akun ini belum VIP. Beli paket lewat web, tunggu dikonfirmasi admin, lalu login." }, 403);
  // Anti-tiru (admin bisa nyalakan): tolak APK tidak resmi. DILETAKKAN SETELAH cek VIP, jadi hanya
  // pembeli VIP aktif yang menerima pesan + link unduh; yang belum/habis VIP diarahkan perpanjang dulu.
  // catat sidik jari yang masuk (buat admin lihat & tentukan mana yang resmi)
  const sigIn = String(b.sig || "").replace(/[^a-f0-9]/gi, "").slice(0, 80);
  if (sigIn) { try { await env.DB.prepare("INSERT INTO app_sigs(sig, n, last, ver) VALUES(?,1,?,?) ON CONFLICT(sig) DO UPDATE SET n = n + 1, last = excluded.last, ver = excluded.ver").bind(sigIn, Date.now(), String(b.ver || "").slice(0, 16)).run(); } catch {} }
  const sigRow = ((await env.DB.prepare("SELECT k, v FROM kv WHERE k IN ('app_sigcheck','app_sig','app_sigstrict')").all()).results || []);
  const sigKv = Object.fromEntries(sigRow.map((r) => [r.k, r.v]));
  const wantSig = (sigKv.app_sig && /^[a-f0-9]{64}$/i.test(sigKv.app_sig)) ? sigKv.app_sig.toLowerCase() : OFFICIAL_SIG;
  // Tolak HANYA kalau sidik jari ADA tapi SALAH (ciri khas crack yang di-tanda-tangani ulang
  // dengan keystore lain). Sidik jari KOSONG = APK lama asli (sebelum v8.07 belum kirim sidik
  // jari) -> jangan tolak, biar pembeli lama tidak ikut terkunci sampai mereka update.
  // Mode ketat (app_sigstrict=1): tolak juga yang kosong.
  const sigStrict = sigKv.app_sigstrict === "1";
  const sigBad = sigIn ? sigIn.toLowerCase() !== wantSig : sigStrict;
  if (sigKv.app_sigcheck === "1" && sigBad) {
    await devLog(env, u.id, device, dname, ip, sigIn ? "ditolak: sidik jari APK salah (crack)" : "ditolak: APK lama tanpa sidik jari (mode ketat)");
    return json({ error: "app_fake", detail: "Aplikasi tidak resmi atau sudah dimodifikasi. Pakai aplikasi resmi Proxy Pidz dari admin." }, 403);
  }
  if (device && kickedList(u).includes(device)) {
    if (!(b.manual === true || b.manual === 1)) return json({ error: "kicked", detail: "Kamu dikeluarkan admin. Login ulang pakai password (update app ke versi terbaru kalau tombol masuk tidak berhasil)." }, 401);
    await env.DB.prepare("UPDATE users SET kicked_dev = ? WHERE id = ?").bind(kickedList(u).filter((x) => x !== device).join(","), u.id).run();
  }
  if (u.device && device && u.device !== device) { await devLog(env, u.id, device, dname, ip, "ditolak: HP lain"); return json({ error: "other_device" }, 403); }
  if (!u.device && device) await env.DB.prepare("UPDATE users SET device = ?, dname = ? WHERE id = ?").bind(device, dname, u.id).run();
  else if (device && dname && u.dname !== dname) await env.DB.prepare("UPDATE users SET dname = ? WHERE id = ?").bind(dname, u.id).run();

  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id).run();
  const token = randomToken();
  const nowMs = Date.now();
  await env.DB.prepare("INSERT INTO sessions(hash, user_id, expires, device, dname, ip, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(await sha256Hex(token), u.id, nowMs + SESSION_DAYS * 86400000, device, dname, ip, nowMs, nowMs).run();
  await devLog(env, u.id, device, dname, ip, "login");

  await ensureRefCode(env, u);
  await settleReferral(env, u.id, device, ip); // validasi & bayar hadiah referral (anti-nuyul) sekarang device & IP ketahuan
  const fresh = await env.DB.prepare("SELECT vip_until, coins, ref_code FROM users WHERE id = ?").bind(u.id).first();
  if (fresh) { u.vip_until = fresh.vip_until; u.coins = fresh.coins; u.ref_code = fresh.ref_code; }
  return json({ token, username: u.username, vip_until: u.vip_until, active: u.vip_until > Date.now(), auto_off: await getAutoOff(env), notice: await getNotice(env), ref_code: u.ref_code || "", coins: Math.max(0, Number(u.coins) || 0), day_mb: userMbCap(u, await getGlobalMb(env)), used_today: await usedTodayBytes(env, u.id) });
}

// batas lama satu kali tersambung (menit), diatur admin. 0 = tidak dibatasi. Belum diatur = 3 menit.
let autoOffCache = { t: 0, v: 3 };
// batas tekan cari/sambung per user per hari (0 = tanpa batas), diatur dari admin
let dailyLimCache = { t: 0, v: DAILY_CONNECT_LIMIT };
async function getDailyLimit(env) {
  if (Date.now() - dailyLimCache.t < 30000) return dailyLimCache.v;
  let v = DAILY_CONNECT_LIMIT;
  try { const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_daily_limit'").first(); if (r && r.v !== "") v = Math.max(0, parseInt(r.v, 10) || 0); } catch {}
  dailyLimCache = { t: Date.now(), v };
  return v;
}
// batas pemakaian data harian per user dalam MB (0 = tanpa batas global), diatur dari admin
let dataMbCache = { t: 0, v: 0 };
async function getGlobalMb(env) {
  if (Date.now() - dataMbCache.t < 30000) return dataMbCache.v;
  let v = 0;
  try { const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_daily_mb'").first(); if (r && r.v !== "") v = Math.max(0, parseInt(r.v, 10) || 0); } catch {}
  dataMbCache = { t: Date.now(), v };
  return v;
}
// batas efektif untuk satu user (MB): pakai batas khusus user kalau >0, selain itu ikut global
function userMbCap(u, globalMb) {
  const pu = Math.max(0, parseInt(u && u.day_mb, 10) || 0);
  return pu > 0 ? pu : (globalMb || 0);
}
// berapa byte yang sudah dipakai user hari ini
async function usedTodayBytes(env, uid) {
  try { const r = await env.DB.prepare("SELECT bytes FROM usage_daily WHERE user_id = ? AND day = ?").bind(uid, dayKey(Date.now())).first(); return Math.max(0, parseInt(r && r.bytes, 10) || 0); } catch { return 0; }
}
async function getAutoOff(env) {
  if (Date.now() - autoOffCache.t < 60000) return autoOffCache.v;
  let v = 3;
  try {
    const r = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_autooff'").first())?.v;
    if (r !== undefined && r !== null && r !== "") v = Math.max(0, Math.min(1440, parseInt(r, 10) || 0));
  } catch {}
  autoOffCache = { t: Date.now(), v };
  return v;
}

// Chat admin langsung dari app (pakai token app, tanpa login web). Memakai penyimpanan chat yang sama dengan web.
async function apiChat(request, env, what) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  const b = await readBody(request);
  if (what === "list") {
    const msgs = await chatFetch(env, u.id, Math.max(0, parseInt(b.after, 10) || 0), "user");
    return json({ msgs, unread: 0 });
  }
  if (what === "send") {
    if (!(await rateHit(env, "chat:" + u.id, 30, 60 * 1000))) return json({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    const r = await chatSave(env, u.id, false, b);
    return json(r, r.error ? 400 : 200);
  }
  // foto: hanya milik percakapan user ini
  const f = await env.DB.prepare("SELECT * FROM chat_files WHERE id = ?").bind(parseInt(b.id, 10) || 0).first();
  if (!f || f.user_id !== u.id) return json({ error: "not_found" }, 404);
  return json({ mime: f.mime, data: f.data });
}

// Tautkan Gmail/email ke akun dari app: kode OTP dikirim ke email itu, lalu dimasukkan di app.
async function apiEmail(request, env, what) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  const b = await readBody(request);
  if (what === "start") {
    const em = normEmail(b.email);
    if (!em) return json({ error: "Format email tidak valid." }, 400);
    const other = await env.DB.prepare("SELECT user_id FROM emails WHERE ekey = ?").bind(em.key).first();
    if (other && other.user_id !== u.id) return json({ error: "Email ini sudah dipakai akun lain." }, 400);
    if (!(await rateHit(env, "appem:" + u.id, 3, 15 * 60 * 1000))) return json({ error: "Kode sudah sering diminta. Tunggu beberapa menit." }, 429);
    const o = await otpCreate(env, "link", u.id, { email: em.email, key: em.key });
    try { await sendOtp(env, em.email, o.code, "link"); } catch { return json({ error: MAIL_ERR }, 502); }
    return json({ rid: o.id, email: maskEmail(em.email) });
  }
  const o = await otpCheck(env, b.rid, "link", b.code);
  if (!o || o.user_id !== u.id) return json({ error: "Kode salah atau sudah kedaluwarsa." }, 400);
  const d = JSON.parse(o.data || "{}");
  const other = await env.DB.prepare("SELECT user_id FROM emails WHERE ekey = ?").bind(d.key).first();
  if (other && other.user_id !== u.id) return json({ error: "Email ini sudah dipakai akun lain." }, 400);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM emails WHERE user_id = ?").bind(u.id),
    env.DB.prepare("INSERT INTO emails(user_id, email, ekey) VALUES(?,?,?)").bind(u.id, d.email, d.key),
  ]);
  return json({ ok: true, email: maskEmail(d.email) });
}

// app memberi tahu proxy mana yang sedang dipakai (login + port lengket) -> port itu dikunci untuk user ini.
// Satu user satu kunci (koneksi lama dilepas). Berlaku 3 jam, diperbarui tiap tersambung lagi.
async function apiLease(request, env) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  const b = await readBody(request);
  const port = parseInt(b.port, 10);
  const login = String(b.user || "");
  if (!(port >= 10000 && port <= 19999) || !login) return json({ ok: false });
  const pool = (await env.DB.prepare("SELECT id, login FROM pool").all()).results || [];
  // akun pool = login yang menjadi awal username (username = login + "__" + parameter lokasi)
  const base = login.split("__")[0];
  const e = pool.find((r) => r.login === base) || pool.filter((r) => r.login && login.startsWith(r.login)).sort((x, y) => y.login.length - x.login.length)[0];
  if (!e) return json({ ok: false });
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM port_lease WHERE user_id = ? OR until < ?").bind(u.id, now),
    env.DB.prepare("INSERT INTO port_lease(acc_id, port, user_id, until) VALUES(?, ?, ?, ?) ON CONFLICT(acc_id, port) DO UPDATE SET user_id = excluded.user_id, until = excluded.until").bind(e.id, port, u.id, now + 3 * 3600000),
  ]);
  return json({ ok: true });
}

// app melaporkan pemakaian data (unduh + unggah) sejak laporan terakhir
async function apiUsage(request, env) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  const b = await readBody(request);
  const n = Math.max(0, Math.min(5 * 1024 * 1024 * 1024, Math.floor(Number(b.bytes) || 0))); // maks 5 GB per laporan
  if (n > 0) {
    await env.DB.batch([
      env.DB.prepare("UPDATE users SET used_bytes = COALESCE(used_bytes, 0) + ? WHERE id = ?").bind(n, u.id),
      env.DB.prepare("INSERT INTO usage_daily(user_id, day, bytes) VALUES(?, ?, ?) ON CONFLICT(user_id, day) DO UPDATE SET bytes = bytes + excluded.bytes").bind(u.id, dayKey(Date.now()), n),
    ]);
  }
  return json({ ok: true, auto_off: await getAutoOff(env), notice: await getNotice(env), chat_unread: await chatUnreadUser(env, u.id), bonus: bonusJson(await bonusPending(env, u.id)) });
}
function fmtBytes(n) {
  n = Number(n) || 0;
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + " KB";
  if (n < 1024 * 1024 * 1024) return (n / 1048576).toFixed(1) + " MB";
  return (n / 1073741824).toFixed(2) + " GB";
}

// Info dari admin untuk semua pembeli (tampil di app). Kosong = tidak ada info.
let noticeCache = { t: 0, v: null };
async function getNotice(env) {
  if (Date.now() - noticeCache.t < 30000) return noticeCache.v;
  let v = null;
  try {
    const rows = (await env.DB.prepare("SELECT k, v FROM kv WHERE k IN ('app_notice', 'app_notice_t')").all()).results || [];
    const kv = Object.fromEntries(rows.map((r) => [r.k, r.v]));
    if (kv.app_notice) v = { text: kv.app_notice, t: parseInt(kv.app_notice_t, 10) || 0 };
  } catch {}
  noticeCache = { t: Date.now(), v };
  return v;
}

async function apiMe(request, env) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  await touchSession(request, env);
  const em = await env.DB.prepare("SELECT email FROM emails WHERE user_id = ?").bind(u.id).first().catch(() => null);
  await ensureRefCode(env, u);
  if (u.ref_pending && !u.ref_done) {
    await settleReferral(env, u.id, u.device, clientIp(request));
    const fresh = await env.DB.prepare("SELECT vip_until, coins FROM users WHERE id = ?").bind(u.id).first();
    if (fresh) { u.vip_until = fresh.vip_until; u.coins = fresh.coins; }
  }
  return json({ username: u.username, vip_until: u.vip_until, active: u.vip_until > Date.now(), auto_off: await getAutoOff(env),
    notice: await getNotice(env), chat_unread: await chatUnreadUser(env, u.id), email: em ? maskEmail(em.email) : "", bonus: bonusJson(await bonusPending(env, u.id)),
    ref_code: u.ref_code || "", coins: Math.max(0, Number(u.coins) || 0),
    day_mb: userMbCap(u, await getGlobalMb(env)), used_today: await usedTodayBytes(env, u.id) });
}

// Info versi aplikasi (diatur dari panel admin). Link unduh hanya diberikan ke akun yang masih aktif.
// daftar alamat server untuk aplikasi (diatur admin di tab Pengaturan). Aplikasi menyimpannya dan mencoba berurutan.
function cleanServers(txt) {
  return [...new Set(String(txt || "").split(/[\s,]+/).map((x) => x.trim().replace(/\/+$/, ""))
    .filter((x) => /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(:\d+)?$/i.test(x)))].slice(0, 8);
}
async function apiServers(env) {
  const v = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_servers'").first())?.v || "[]";
  let list = [];
  try { list = cleanServers(JSON.parse(v).join("\n")); } catch {}
  return new Response(JSON.stringify({ servers: list }), { headers: { "content-type": "application/json", "cache-control": "public, max-age=300" } });
}
async function apiUpdate(request, env) {
  const rows = (await env.DB.prepare("SELECT k, v FROM kv WHERE k IN ('app_code','app_name','app_notes','app_url')").all()).results || [];
  const kv = Object.fromEntries(rows.map((r) => [r.k, r.v]));
  const out = { code: parseInt(kv.app_code, 10) || 0, name: kv.app_name || "", notes: kv.app_notes || "" };
  const u = await authUser(request, env);
  if (u && u.vip_until > Date.now()) {
    out.url = kv.app_url || env.APK_URL || "";
    const m = await apkMeta(env);
    // APK yang diunggah ke web: app 7.63+ mengunduh per potongan (lebih andal daripada satu file 15 MB)
    if (m && out.url === m.url) out.apk = { base: m.url.replace(/\/[^/]+$/, ""), parts: m.parts, size: m.size, sha256: m.sha, code: m.code };
  }
  return json(out);
}

function rnd10() {
  let r = "";
  for (let i = 0; i < 10; i++) r += Math.floor(Math.random() * 10);
  return r;
}
function buildUser(e, cc, city, asn, zip, state) {
  if (e.style === "ox") {
    // gaya Oxylabs: customer-LOGIN-cc-id-city-jakarta-sessid-XXXX-sesstime-10 ; sessid berbeda = IP berbeda
    // catatan Oxylabs: kalau cc dipakai, ASN diabaikan, jadi ASN hanya dikirim tanpa negara/kota
    const base = /^customer-/i.test(e.login) ? e.login : "customer-" + e.login;
    const p = [];
    if (asn && !city) p.push("ASN-" + asn);
    else {
      if (city && !cc) cc = "id";
      if (cc) { p.push("cc-" + cc); if (city) p.push("city-" + city); }
    }
    p.push("sessid-" + rnd10(), "sesstime-10");
    return base + "-" + p.join("-");
  }
  if (e.style !== "di") return e.login;
  if ((city || asn || state) && !cc) cc = "id";
  const params = [];
  if (cc) {
    params.push("cr." + cc);
    if (state) params.push("state." + state);
    if (city) params.push("city." + city);
  }
  // urutan sama dengan yang dihasilkan dashboard DataImpulse: cr;state;city;zip;asn
  if (zip && cc) params.push("zip." + zip);
  if (asn) params.push("asn." + asn);
  return params.length ? e.login + "__" + params.join(";") : e.login;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Daftar lokasi + stok dari dashboard provider (butuh token yang ditempel admin). Gagal/tanpa token => null (tidak memblokir apa pun).
const diCache = new Map();
async function diList(env, cc, groupby, asn, cities, zip) {
  try {
    const key = [cc, groupby, asn, (cities || []).join(","), zip].join("|");
    const hit = diCache.get(key);
    if (hit && Date.now() - hit.t < 90000) return hit.v;
    const tk = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'di_token'").first())?.v || "";
    if (!tk) return null;
    const r = await fetch("https://data.dataimpulse.com/api/proxy/get_filtered_locations", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", authorization: "Bearer " + tk, origin: "https://app.dataimpulse.com", referer: "https://app.dataimpulse.com/" },
      body: JSON.stringify({ pool_type: "residental", countries: [cc], cities: cities || [], zipcodes: zip ? [zip] : [], asns: asn ? [asn] : [], groupby }),
      signal: AbortSignal.timeout(4000),
    });
    if (r.status === 401 || r.status === 403) {
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('di_token_bad', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(Date.now())).run();
      return null;
    }
    if (!r.ok) return null;
    const arr = await r.json();
    if (!Array.isArray(arr)) return null;
    const v = arr.map((x) => ({ code: String(x.code || "").toLowerCase(), name: String(x.name || ""), value: parseInt(x.value, 10) || 0 }));
    diCache.set(key, { t: Date.now(), v });
    if (diCache.size > 400) diCache.clear();
    return v;
  } catch { return null; }
}
const nn = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "");
// Stok per lokasi: bertanya langsung dengan filter yang sama seperti dashboard provider (kota + ASN + kode pos, dikelompokkan per provinsi).
// Daftar kota hanya dipakai untuk mencari kode penulisan yang benar (mis. "East Jakarta"); kalau tidak ketemu di daftar, dipakai nama tanpa spasi.
// Hasil null = tidak bisa dicek (tanpa token / galat); stok 0 = provider membalas kosong untuk filter itu.
async function diResolve(env, cc, state, city, asn, zip) {
  if (!cc || !(city || asn || zip || state)) return null;
  let cityCode = city ? nn(city) : "";
  if (city) {
    const list = await diList(env, cc, "city", asn, [], "");
    if (list) {
      const t = nn(city);
      const m = list.find((x) => nn(x.name) === t || nn(x.code) === t);
      if (m) cityCode = m.code;
    }
  }
  const rows = await diList(env, cc, "state", asn, cityCode ? [cityCode] : [], zip);
  if (!rows) return null;
  if (state) {
    const t = nn(state);
    const m = rows.find((x) => nn(x.name) === t || nn(x.code) === t);
    return { city: cityCode, state: m ? m.code : state, stock: m ? m.value : 0 };
  }
  return { city: cityCode, state: "", stock: rows.reduce((a, x) => a + x.value, 0) };
}

async function apiConnect(request, env) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  if (u.vip_until <= Date.now()) return json({ error: "vip_expired", vip_until: u.vip_until }, 403);

  const b = await readBody(request);
  const cc = String(b.cc || "").toLowerCase().replace(/[^a-z]/g, "").slice(0, 2);
  const city = String(b.city || "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 40);
  const asn = String(b.asn || "").replace(/[^0-9]/g, "").slice(0, 10);
  const zip = /^[0-9]{5}$/.test(String(b.zip || "")) ? String(b.zip) : "";
  const state = String(b.state || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
  const strict = b.strict === true || b.strict === 1;
  const rot = b.rot === true || b.rot === 1;
  const many = Math.min(80, Math.max(1, parseInt(b.n, 10) || 1)); // jumlah port (IP) per akun, untuk daftar pilihan
  const more = b.more === true || b.more === 1; // langkah lanjutan dari satu kali tekan: tidak dihitung kuota lagi
  if (!more) await touchSession(request, env);

  const day = dayKey(Date.now());
  if (!more) {
    const d = await env.DB.prepare(
      "INSERT INTO daily(user_id, day, n) VALUES(?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1 RETURNING n"
    ).bind(u.id, day).first();
    const lim = await getDailyLimit(env);
    if (lim > 0 && (d?.n || 0) > lim) return json({ error: "daily_limit", limit: lim }, 429);
    // batas pemakaian data harian (MB/GB): kalau sudah lewat, tidak boleh cari/sambung lagi hari ini
    const capMb = userMbCap(u, await getGlobalMb(env));
    if (capMb > 0 && (await usedTodayBytes(env, u.id)) >= capMb * 1048576) return json({ error: "data_limit", limit_mb: capMb }, 429);
  }

  if (!poolCache.rows || Date.now() - poolCache.t > 30000) {
    poolCache = { t: Date.now(), rows: (await env.DB.prepare("SELECT * FROM pool WHERE enabled = 1").all()).results || [] };
  }
  const results = poolCache.rows.map((e) => ({ ...e }));
  let entries = (results || []).filter((e) => {
    // proxy statis yang ditandai ASN/negara lain tidak mungkin cocok
    if (e.style !== "di" && e.style !== "ox") {
      if (asn && e.tag_asn && e.tag_asn !== asn) return false;
      if (cc && e.tag_cc && e.tag_cc !== cc) return false;
      // mode ketat: proxy statis harus benar-benar bertanda ASN/negara yang diminta
      if (strict) {
        if (city) return false; // proxy statis tidak punya data kota
        if (asn && e.tag_asn !== asn) return false;
        if (cc && e.tag_cc !== cc) return false;
      }
    }
    return true;
  });

  const score = (e) => {
    let s = 0;
    if (asn && e.tag_asn === asn) s -= 2;
    if (cc && e.tag_cc === cc) s -= 1;
    return s;
  };
  const order = (list) => {
    shuffle(list);
    list.sort((a, b) => score(a) - score(b) || a.last_used - b.last_used);
    return list;
  };
  let resi = order(entries.filter((e) => e.kind === "resi"));
  const dc = order(entries.filter((e) => e.kind !== "resi"));
  // cocokkan nama lokasi dengan daftar provider; stok residential kosong => jangan buang percobaan, hanya datacenter yang dicoba
  const rs = (entries.some((e) => e.style === "di") && String(b.kind || "") !== "dc") ? await diResolve(env, cc, state, city, asn, zip) : null;
  const stock = rs ? rs.stock : null;
  const uCity = rs && rs.city ? rs.city : city;
  const uState = rs && rs.state ? rs.state : state;
  if (stock === 0 && !(b.ign0 === true || b.ign0 === 1)) resi = []; // Cari IP Ultimate/Smart: tetap dicoba walau stok terbaca 0
  // selalu sisakan sampai 2 slot untuk akun non-residential (kalau ada), supaya tidak habis terisi akun residential saja
  const want = String(b.kind || "");
  const nDc = Math.min(dc.length, 2);
  const cands = want === "resi" ? resi.slice(0, MAX_CANDIDATES)
    : want === "dc" ? dc.slice(0, MAX_CANDIDATES)
    : [...resi.slice(0, MAX_CANDIDATES - nDc), ...dc.slice(0, nDc)];

  if (!cands.length) return json({ error: "no_proxy" }, 503);

  if (!more) { await env.DB.prepare("UPDATE pool SET last_used = ? WHERE id = ?").bind(Date.now(), cands[0].id).run(); cands[0].last_used = Date.now(); }

  // port lengket yang sedang dipakai orang (dan yang sudah dibagikan di jawaban ini) tidak dibagikan lagi
  const busy = new Set();
  try {
    for (const r of ((await env.DB.prepare("SELECT acc_id, port FROM port_lease WHERE until > ?").bind(Date.now()).all()).results || [])) busy.add(r.acc_id + ":" + r.port);
  } catch {}
  const freePort = (id) => {
    for (let k = 0; k < 40; k++) {
      const p = 10000 + Math.floor(Math.random() * 10000);
      if (!busy.has(id + ":" + p)) { busy.add(id + ":" + p); return p; }
    }
    // hampir mustahil: cari berurutan dari titik acak
    const st = Math.floor(Math.random() * 10000);
    for (let k = 1; k <= 10000; k++) {
      const p = 10000 + ((st + k) % 10000);
      if (!busy.has(id + ":" + p)) { busy.add(id + ":" + p); return p; }
    }
    return 10000 + st;
  };

  return json({
    // sengaja tidak mengirim jenis proxy (residential / datacenter) ke app
    // gaya DI: port 10000-19999 = IP "lengket" (satu port mengikat satu IP), jadi IP yang dicek app sama dengan yang dipakai VPN
    candidates: cands.flatMap((e) => {
      const reps = (e.style === "di" || e.style === "ox") ? many : 1; // gaya DI: tiap port acak = IP berbeda
      // rot: separuh percobaan memakai port utama akun (acak, sama seperti string dashboard/Super Proxy), sisanya port lengket
      // port utama akun = IP berputar tiap koneksi: IP yang diuji app beda dengan yang dipakai VPN -> lokasi nyasar. Dimatikan.
      const nRot = 0; void rot;
      return Array.from({ length: reps }, (_, i) => ({ id: e.id, host: e.host, port: e.style === "di" && i >= nRot ? freePort(e.id) : e.port, user: buildUser(e, cc, uCity, asn, zip, uState), pass: e.pw }));
    }),
    vip_until: u.vip_until,
    auto_off: await getAutoOff(env),
    day_mb: userMbCap(u, await getGlobalMb(env)),   // batas data harian efektif (MB; 0 = tanpa batas)
    ...(stock !== null ? { stock } : {}),
  });
}

async function apiReport(request, env) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  const b0 = await readBody(request);
  // beberapa laporan sekaligus (items) = satu panggilan, hemat CPU
  if (Array.isArray(b0.items)) {
    const its = b0.items.slice(0, 20).filter((x) => x && typeof x === "object");
    const now = Date.now();
    const pr = poolCache.rows || (await env.DB.prepare("SELECT * FROM pool").all()).results || [];
    const st = [];
    for (const x of its) {
      const id = parseInt(x.id, 10) || 0;
      const e = pr.find((r) => r.id === id);
      const res = ["ok", "dead", "nomatch", "none"].includes(x.result) ? x.result : "none";
      if (e && res === "ok") st.push(env.DB.prepare("UPDATE pool SET fails = 0, uses = uses + 1, last_ok = ? WHERE id = ?").bind(now, id));
      const why = String(x.why || "").replace(/[\r\n]/g, " ").slice(0, 80);
      if (e && res === "dead") st.push(why
        ? env.DB.prepare("UPDATE pool SET fails = fails + 1, last_err = ?, last_err_ts = ? WHERE id = ?").bind(why, now, id)
        : env.DB.prepare("UPDATE pool SET fails = fails + 1 WHERE id = ?").bind(id));
      st.push(env.DB.prepare("INSERT INTO logs(ts, user_id, username, pool_id, label, kind, req, result) VALUES(?,?,?,?,?,?,?,?)")
        .bind(now, u.id, u.username, id, e ? e.label : "", e ? e.kind : "", String(x.req || "").slice(0, 80), res));
    }
    if (st.length) await env.DB.batch(st);
    return json({ ok: true });
  }
  const b = b0;
  const id = parseInt(b.id, 10) || 0;
  const result = ["ok", "dead", "nomatch", "none"].includes(b.result) ? b.result : "dead";
  const req = String(b.req || "").slice(0, 80);

  let label = "", kind = "";
  if (id) {
    const e = await env.DB.prepare("SELECT * FROM pool WHERE id = ?").bind(id).first();
    if (e) {
      label = e.label; kind = e.kind;
      if (result === "ok") {
        await env.DB.prepare("UPDATE pool SET fails = 0, uses = uses + 1, last_ok = ? WHERE id = ?").bind(Date.now(), id).run();
      } else if (result === "dead") {
        const fails = e.fails + 1;
        await env.DB.prepare("UPDATE pool SET fails = ?, enabled = ? WHERE id = ?")
          .bind(fails, AUTO_DISABLE_FAILS > 0 && fails >= AUTO_DISABLE_FAILS ? 0 : e.enabled, id).run();
        if (AUTO_DISABLE_FAILS > 0 && fails >= AUTO_DISABLE_FAILS) poolDirty();
      }
    }
  }
  await env.DB.prepare("INSERT INTO logs(ts, user_id, username, pool_id, label, kind, req, result) VALUES(?,?,?,?,?,?,?,?)")
    .bind(Date.now(), u.id, u.username, id, label, kind, req, result).run();
  if (Date.now() - lastLogClean > 3600000) { lastLogClean = Date.now(); await env.DB.prepare("DELETE FROM logs WHERE ts < ?").bind(Date.now() - 30 * 86400000).run(); }
  return json({ ok: true });
}

// ---------- web publik ----------
const CHAT_CSS = `
.chatwrap{max-width:760px;margin:0 auto;padding:8px 0}
.chatwrap.page{padding:10px 0 0}
.chat{border:1px solid var(--line);border-radius:14px;background:var(--card);display:flex;flex-direction:column;height:min(72vh,640px);overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.chat.full{height:calc(100dvh - 120px);min-height:420px}
.chead{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--line);background:var(--bg2)}
.cback{flex:0 0 auto;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--tx);font-size:18px;text-decoration:none;padding:0;cursor:pointer;letter-spacing:0}
.cav{flex:0 0 auto;width:38px;height:38px;border-radius:50%;background:var(--pri);color:var(--onpri);display:flex;align-items:center;justify-content:center;font:700 16px var(--disp);overflow:hidden}
.cav img{width:100%;height:100%;object-fit:cover;background:#0b1830}
.cwho{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}.cwho b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cwho span{font-size:12px}
.cwho .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--ok);margin-right:5px;vertical-align:1px}
.ckel{width:auto;padding:7px 11px;font-size:11.5px}
.cmsgs{flex:1;overflow-y:auto;padding:12px 12px 6px;display:flex;flex-direction:column;gap:6px;background:radial-gradient(circle at 20% 10%,rgba(255,178,36,.05),transparent 40%),var(--card)}
.cempty{margin:auto;text-align:center;max-width:260px;font-size:14px}
.cday{align-self:center;margin:8px 0 4px}.cday span{font:600 11px var(--mono);letter-spacing:.04em;color:var(--mut);background:var(--bg2);border:1px solid var(--line);padding:3px 10px;border-radius:20px}
.cm{max-width:80%;padding:7px 10px 5px;border-radius:14px;font-size:14.5px;line-height:1.45;word-wrap:break-word;overflow-wrap:anywhere}
.cm.me{align-self:flex-end;background:var(--pri);color:var(--onpri);border-bottom-right-radius:4px}
.cm.them{align-self:flex-start;background:var(--bg2);border:1px solid var(--line);border-bottom-left-radius:4px}
.cm a{color:inherit;text-decoration:underline}
.cm .cts{font-size:10.5px;opacity:.65;text-align:right;margin-top:2px}.cm .ck{letter-spacing:-3px;margin-left:2px}
.cimg{display:block;max-width:100%;max-height:280px;border-radius:9px;margin:2px 0 4px}
.cform{display:flex;gap:8px;align-items:flex-end;padding:9px 10px;border-top:1px solid var(--line);background:var(--bg2)}
.cform textarea{flex:1 1 auto;width:auto;min-width:0;resize:none;min-height:42px;max-height:140px;padding:10px 14px;border-radius:21px;border:1px solid var(--line);background:var(--bg);color:var(--tx);font:15px/1.4 system-ui,sans-serif;margin:0}
.cform textarea:focus{outline:none;border-color:var(--pri)}
.cpic{flex:0 0 auto;cursor:pointer;color:var(--mut);width:42px;height:42px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;margin:0}
.cpic:hover{color:var(--pri)}
.cform .csend{flex:0 0 auto;width:42px;height:42px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;letter-spacing:0}
.cform .csend:disabled{opacity:.5}
.cprev{display:flex;align-items:center;gap:10px;padding:8px 12px;border-top:1px solid var(--line);background:var(--bg2)}.cprev[hidden]{display:none}.cprev img{height:52px;border-radius:6px}.cprev button{width:auto;margin-left:auto}
.cerr{color:var(--bad);font-size:13px;padding:0 12px}.cerr:empty{display:none}
.chatcta{display:flex;align-items:center;gap:12px;margin:14px 0;padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;text-decoration:none}
.chatcta>span{font-size:24px}.chatcta>div{flex:1}.chatcta>i{font-style:normal;font-size:22px;color:var(--mut)}.chatcta.un{border-color:var(--pri)}
.crow{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line);color:inherit;text-decoration:none}.crow.un{background:rgba(255,170,60,.07)}
.tabs a.chatlink i{font-style:normal;background:#ff5d4d;color:#fff;border-radius:9px;padding:0 6px;font-size:11px;margin-left:2px}
.cfab{position:fixed;right:18px;bottom:18px;z-index:60;width:60px;height:60px;border-radius:50%;padding:0;border:0;background:var(--pri);color:var(--onpri);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.45);cursor:pointer;letter-spacing:0;transition:transform .15s}
.cfab:hover{transform:scale(1.06)}.cfab.on{transform:rotate(-8deg)}
.cfab i{position:absolute;top:-3px;right:-3px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#ff3b30;color:#fff;font:700 12px/22px system-ui,sans-serif;font-style:normal;border:2px solid var(--bg)}.cfab i[hidden]{display:none}
.ctip{position:fixed;right:88px;bottom:28px;z-index:60;max-width:220px;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:12px 12px 4px 12px;padding:10px 30px 10px 12px;font-size:13.5px;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer}
.ctip[hidden]{display:none}.ctip button{position:absolute;top:4px;right:4px;width:22px;height:22px;padding:0;border:0;background:transparent;color:var(--mut);font-size:12px;letter-spacing:0}
.cpanel{position:fixed;right:18px;bottom:90px;z-index:61;width:380px;height:min(600px,calc(100dvh - 120px));border-radius:16px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.55);border:1px solid var(--line);background:var(--card)}
.cpanel[hidden]{display:none}.cpanel iframe{width:100%;height:100%;border:0;display:block}
.cembed .chat.full{height:100vh;height:100dvh;min-height:0}
@media(max-width:700px){.cpanel{inset:0;width:auto;height:100dvh;border-radius:0;border:0}body.chatopen .cfab{display:none}body.chatopen{overflow:hidden}}
`;
const CHAT_EMBED_BASE = `:root{--bg:#f4f7fb;--bg2:#eef2f8;--card:#ffffff;--card2:#f3f6fb;--tx:#14213d;--mut:#5b6b82;--dim:#8a97a8;--pri:#2563eb;--onpri:#ffffff;--ok:#16a34a;--bad:#dc2626;--line:#dbe3ee;
--disp:"Bahnschrift","Arial Narrow","Roboto Condensed","Helvetica Neue",system-ui,sans-serif;--mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
*{box-sizing:border-box}html,body{margin:0;height:100%;background:var(--card);color:var(--tx);font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}.mut{color:var(--mut)}button{font:inherit;cursor:pointer;border:1px solid var(--pri);background:var(--pri);color:var(--onpri);border-radius:6px;padding:8px 12px}button.s.n{background:transparent;color:var(--tx);border-color:var(--line)}
.cembed .chat{height:100dvh;border:0;border-radius:0;box-shadow:none}`;
const CSS = `
:root{--bg:#f4f7fb;--bg2:#eef2f8;--card:#ffffff;--card2:#f3f6fb;--tx:#14213d;--mut:#5b6b82;--dim:#8a97a8;--pri:#2563eb;--onpri:#ffffff;--ok:#16a34a;--bad:#dc2626;--line:#dbe3ee;
--disp:"Bahnschrift","Arial Narrow","Roboto Condensed","Helvetica Neue",system-ui,sans-serif;--mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--tx)}
a{color:var(--pri)}
main{max-width:1040px;margin:0 auto;padding:0 18px 40px}
.nav{display:flex;align-items:center;gap:18px;padding:16px 0;border-bottom:1px solid var(--line)}
.brand{font:700 18px var(--disp);letter-spacing:.16em;color:var(--tx);text-decoration:none;margin-right:auto}
.nav a.l{color:var(--mut);text-decoration:none;font-size:13px;letter-spacing:.06em}
.nav a.l:hover{color:var(--tx)}
.hero{padding:56px 0 34px;max-width:720px}
.kick{font:500 11.5px var(--mono);letter-spacing:.18em;color:var(--pri);text-transform:uppercase}
h1{font:700 clamp(34px,7vw,58px)/1.02 var(--disp);letter-spacing:.01em;margin:14px 0 14px}
h1 em{font-style:normal;color:var(--pri)}
.lead{font-size:17px;color:var(--mut);max-width:560px;margin:0 0 26px}
.row{display:flex;gap:10px;flex-wrap:wrap}
.btn,button{display:inline-block;text-align:center;padding:12px 20px;border:1px solid var(--pri);border-radius:6px;background:var(--pri);color:var(--onpri);font:700 14px var(--disp);letter-spacing:.1em;text-transform:uppercase;text-decoration:none;cursor:pointer}
.btn.o{background:transparent;color:var(--pri)}
.btn:hover,button:hover{filter:brightness(1.08)}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:8px;overflow:hidden;margin:6px 0 12px}
.facts div{background:var(--card);padding:16px}
.facts b{display:block;font:600 12px var(--mono);letter-spacing:.12em;color:var(--pri);margin-bottom:4px}
.facts span{color:var(--mut);font-size:13.5px}
section{padding:34px 0 8px}
h2{font:700 26px var(--disp);letter-spacing:.04em;margin:0 0 6px}
.sub{color:var(--mut);margin:0 0 20px}
.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.plan{position:relative;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:22px 20px;display:flex;flex-direction:column}
.plan.best{border-color:var(--pri)}
.tag{position:absolute;top:-11px;right:16px;background:var(--pri);color:var(--onpri);font:700 10.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;padding:3px 9px;border-radius:4px}
.plan h3{font:600 14px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--mut);margin:0}
.price{font:700 44px/1.1 var(--disp);margin:10px 0 0}
.price span{font:500 15px var(--mono);color:var(--mut);margin-right:6px}
.per{font:12.5px var(--mono);color:var(--dim);margin-bottom:16px}
.plan ul{list-style:none;padding:0;margin:0 0 20px;flex:1}
.plan li{padding:7px 0;border-top:1px solid var(--line);color:var(--mut);font-size:13.5px}
.plan li:before{content:"";display:inline-block;width:7px;height:7px;background:var(--pri);margin-right:10px;border-radius:1px}
.plan .btn{width:100%}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:20px;margin:14px 0}
.card h2{font-size:20px}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;counter-reset:s}
.steps div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:18px 18px 16px}
.steps div:before{counter-increment:s;content:"0" counter(s);font:600 13px var(--mono);color:var(--pri);letter-spacing:.14em;display:block;margin-bottom:8px}
.steps b{display:block;font:700 17px var(--disp);letter-spacing:.04em;margin-bottom:4px}
.steps span{color:var(--mut);font-size:13.5px}
fieldset{border:0;padding:0;margin:0 0 18px}
legend{font:600 12px var(--mono);letter-spacing:.16em;color:var(--pri);text-transform:uppercase;padding:0;margin-bottom:10px}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.opt{position:relative;display:block;cursor:pointer}
.opt input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
.opt span{display:block;border:1px solid var(--line);border-radius:8px;padding:12px 14px;background:var(--bg2)}
.opt b{display:block;font:700 16px var(--disp);letter-spacing:.04em}
.opt small{color:var(--mut);font:12px var(--mono)}
.opt input:checked+span{border-color:var(--pri);background:#e8f0fe}
.opt input:focus-visible+span{outline:2px solid var(--pri)}
label.f{display:block;font-size:12.5px;color:var(--mut);margin-top:10px}
input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select{width:100%;padding:11px 12px;margin:5px 0 4px;border-radius:6px;border:1px solid var(--line);background:var(--bg2);color:var(--tx);font:inherit}
input:focus,select:focus{outline:2px solid var(--pri);outline-offset:0}
.chk{display:flex;gap:10px;align-items:flex-start;color:var(--mut);font-size:12.5px;margin:14px 0}
.chk input{width:auto;margin-top:3px}
form button{width:100%}
.mut{color:var(--mut);font-size:13px}.ok{color:var(--ok)}.bad{color:var(--bad)}
.alert{border:1px solid var(--bad);background:#fdecec;color:#b91c1c;border-radius:8px;padding:12px 14px;margin:0 0 16px}
.alert.g{border-color:var(--ok);background:#e8f7ee;color:#166534}
.sum{width:100%;border-collapse:collapse;margin:8px 0 18px}
.sum td{padding:9px 0;border-bottom:1px solid var(--line)}
.sum td:last-child{text-align:right;font-family:var(--mono)}
.faq details{border-top:1px solid var(--line);padding:12px 0}
.faq summary{cursor:pointer;font-weight:600}
.faq p{color:var(--mut);margin:8px 0 0}
footer{margin-top:40px;padding-top:18px;border-top:1px solid var(--line);color:var(--dim);font-size:12.5px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
button.s{width:auto;padding:6px 10px;font:600 12px system-ui;letter-spacing:0;text-transform:none;border-radius:6px;margin:2px}
button.r{background:var(--bad);border-color:var(--bad);color:#fdecec}button.g{background:var(--ok);border-color:var(--ok);color:#e8f7ee}button.n{background:var(--card2);border-color:var(--line);color:var(--tx)}
table{width:100%;border-collapse:collapse;font-size:12.5px}td,th{padding:7px 5px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{color:var(--dim);font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase}
.wrap{overflow-x:auto}
.pp{width:32px;height:32px;object-fit:contain;vertical-align:middle}
.pp.big{width:110px;height:110px;display:block;margin:0 auto 14px}
.brand{display:flex;align-items:center;gap:10px}
.herow{display:grid;grid-template-columns:1fr 230px;gap:30px;align-items:center}
.herow .heroimg{width:100%;max-width:230px;justify-self:center;filter:drop-shadow(0 18px 30px rgba(37,99,235,.10))}
.lg{max-width:380px;margin:12vh auto 0;text-align:center}.lg .kick{margin-bottom:14px}.lg .card{text-align:left}
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:16px;padding:12px 0;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line);margin-bottom:18px}
.top .brand{font:700 15px var(--disp);letter-spacing:.14em;margin:0;text-decoration:none;color:var(--tx)}
.top .brand small{font:600 10px var(--mono);color:var(--pri);letter-spacing:.2em;margin-left:6px;border:1px solid var(--pri);border-radius:4px;padding:1px 5px}
.tabs{display:flex;gap:2px;margin:0 auto 0 8px;overflow-x:auto}
.tabs a{color:var(--mut);text-decoration:none;font-size:13px;padding:7px 12px;border-radius:6px;white-space:nowrap}
.tabs a:hover{background:var(--card2);color:var(--tx)}
.tabs i{font:700 10.5px var(--mono);font-style:normal;background:var(--pri);color:var(--onpri);border-radius:9px;padding:1px 6px;margin-left:3px}
.inl{display:inline}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:6px}
.stat{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.stat span{display:block;font:500 10.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}
.stat b{display:block;font:700 30px/1.15 var(--disp);margin-top:4px}.stat b small{font-size:16px;color:var(--dim)}
.stat b.ok{color:var(--ok)}.stat b.warn{color:var(--pri)}
${CHAT_CSS}
.panel{background:var(--card);border:1px solid var(--line);border-radius:10px;margin:16px 0;padding:0;scroll-margin-top:70px;overflow:hidden}
.panel .ph{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 16px;border-bottom:1px solid var(--line)}
.panel h2{font-size:18px;margin:0}
.panel table th{background:var(--bg2);padding:9px 14px}.panel table td{padding:11px 14px}
.panel tr:last-child td{border-bottom:0}
.empty{text-align:center;color:var(--dim);padding:26px 0!important}
.search{width:240px!important;max-width:100%;margin:0!important;padding:8px 11px!important}
.bdg{display:inline-block;font:600 10.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;border-radius:4px;padding:2px 7px;border:1px solid var(--line);color:var(--mut)}
.bdg.on{color:var(--ok);border-color:#9fd9b4;background:#e8f7ee}.bdg.off{color:var(--bad);border-color:#f5b5b5;background:#fdecec}.bdg.pri{color:var(--pri);border-color:#93b4f5;background:#e8f0fe}
.mono{font-family:var(--mono);font-size:12px}
.acts{white-space:normal;min-width:170px}
b.warn{color:var(--pri)}
.ulink{color:inherit;text-decoration:none;border-bottom:1px dashed var(--line)}
.uhead{padding:16px 4px 8px}.uhead h1{margin:8px 0 4px;font:700 26px var(--disp);letter-spacing:.02em;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kv{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px}.kv span{color:var(--mut);font-size:13px}
.btnrow,.frow{display:flex;flex-wrap:wrap;gap:8px;padding:8px 12px}.frow form{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.dcard{margin:6px 12px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;display:grid;gap:6px}
.dtop{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.btnrow0{display:flex;flex-wrap:wrap;gap:6px}
.lrow{padding:7px 2px;border-bottom:1px solid var(--line);font-size:13px}
a.btn.s.kel{display:inline-block;margin-top:6px}
h3.sub{font:600 13px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:14px 12px 4px}
a.btn.s{display:inline-block;padding:6px 10px;font-size:12.5px;margin:2px 4px 2px 0}
.acts .s{margin:2px 4px 2px 0}
details.more{display:inline-block;vertical-align:top}
details.more summary{cursor:pointer;font-size:12px;color:var(--mut);padding:6px 4px;list-style:none}
details.more summary::-webkit-details-marker{display:none}
details.more[open]{display:block;margin-top:6px}
.mbox{padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg2);margin-top:4px}
.mini{width:120px!important;display:inline-block!important;padding:5px 8px!important;margin:2px 4px 2px 0!important;font-size:12px}
.addp{border-top:1px solid var(--line)}
.addp summary{cursor:pointer;padding:14px 16px;font-weight:600;color:var(--pri)}
.g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:2px 14px;padding:0 16px 18px}
.g2 .full{grid-column:1/-1;margin-top:10px}
.otp{font:700 28px var(--mono)!important;letter-spacing:.5em;text-align:center}.btn.s2{padding:7px 14px;font-size:12px}.nav .btn.s2{margin-left:2px}
.feat{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.fc{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:18px}
.fc i{display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:38px;padding:0 8px;border-radius:8px;background:#e8f0fe;color:var(--pri);font:700 15px var(--mono);font-style:normal;margin-bottom:10px}
.fc b{display:block;font:700 17px var(--disp);letter-spacing:.03em;margin-bottom:4px}
.fc span{color:var(--mut);font-size:13.5px}
.modes{display:grid;gap:10px}
.md{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--pri);border-radius:8px;padding:14px 16px}
.mh{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.mh b{font:700 17px var(--disp);letter-spacing:.03em}
.md p{margin:6px 0 0;color:var(--mut);font-size:13.5px}
/* ---- demo Cari IP (ilustrasi homepage) ---- */
.cdemo{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px;box-shadow:0 10px 30px rgba(15,30,60,.06)}
.cd-top{display:flex;gap:10px;align-items:stretch;margin-bottom:12px}
.cd-field{flex:1;display:flex;align-items:center;gap:8px;background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:600 16px var(--mono,monospace);letter-spacing:.02em;color:var(--tx)}
.cd-dot{width:8px;height:8px;border-radius:50%;background:var(--pri);flex:0 0 auto}
.cd-btn{display:flex;align-items:center;padding:0 18px;border-radius:12px;background:var(--pri);color:#fff;font-weight:700;font-size:14px}
.cd-meta{color:var(--mut);font-size:13px;margin-bottom:10px}
.cd-rows{display:grid;gap:8px}
.cd-row{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg2)}
.cd-row.best{border-color:var(--pri);background:rgba(37,99,235,.06)}
.cd-ip{font:600 15px var(--mono,monospace);color:var(--tx);flex:1}.cd-ip b{color:var(--pri)}
.cd-oct{display:flex;gap:4px;flex:0 0 auto}
.cd-oct i{width:12px;height:16px;border-radius:3px;background:var(--line)}.cd-oct i.on{background:var(--pri)}
.cd-tag{color:var(--mut);font-size:12px;flex:0 0 auto;min-width:96px;text-align:right}
.cd-note{margin-top:14px;padding:14px 16px;border:1px dashed var(--line);border-radius:12px;background:var(--bg2);color:var(--mut);font-size:13.5px;line-height:1.5}
.cd-note b{color:var(--tx)}
@media(max-width:480px){.cd-tag{min-width:0;font-size:11px}.cd-ip{font-size:13.5px}.cd-field{font-size:14px}}
/* video tutorial di halaman akun */
.tutvids{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin-top:4px}
.tutvid{margin:0}.tutvid video{width:100%;border-radius:12px;background:#000;display:block;aspect-ratio:16/9;object-fit:contain}
.tutvid figcaption{margin-top:6px;font-size:13.5px;font-weight:600;color:var(--tx)}
/* referral & koin di halaman akun */
.refc .ph0{display:flex;justify-content:space-between;align-items:center}
.refbox{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:14px;margin:12px 0}
.refbox .refl{min-width:0}
.refbox .refcode{font:800 24px var(--mono,monospace);letter-spacing:.16em;color:var(--pri);margin-top:2px}
.refbox .refacts{display:flex;gap:8px;flex-wrap:wrap}
.refbox .btn.s2{white-space:nowrap}
@media(max-width:560px){.refbox{flex-direction:column;align-items:stretch}.refbox .refacts{width:100%}.refbox .refacts .btn{flex:1 1 auto;text-align:center}}
/* kotak tukar koin */
.rdm{background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:4px}
.rdm-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:12px}
.rdm-top .rdm-ttl{font-weight:800;font-size:15px}
.rdm-top .rdm-bal{font-size:13px;color:var(--mut)}
.rdmtiers{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:2px 0}
@media(max-width:380px){.rdmtiers{grid-template-columns:1fr}}
.rtier{position:relative;display:flex;align-items:center;gap:8px;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer;background:var(--card);transition:border-color .12s,background .12s}
.rtier input{position:absolute;opacity:0;pointer-events:none}
.rtier .rt-b{display:flex;flex-direction:column;min-width:0}
.rtier .rt-b b{font-size:15px}
.rtier .rt-b small{font-size:12.5px;color:var(--mut)}
.rtier .rt-chk{margin-left:auto;width:22px;height:22px;flex:0 0 auto;border-radius:50%;border:1.5px solid var(--line);color:transparent;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
.rtier:has(input:checked){border-color:var(--pri);background:color-mix(in srgb,var(--pri) 8%,var(--card))}
.rtier:has(input:checked) .rt-chk{background:var(--pri);border-color:var(--pri);color:#fff}
.rtier.off{opacity:.5;cursor:not-allowed}
.rdm .btn.wide{margin-top:12px}
/* riwayat ajakan */
.reflist{display:flex;flex-direction:column;gap:2px;margin-top:2px}
.refitem{display:flex;align-items:center;gap:12px;padding:12px 2px;border-top:1px solid var(--line)}
.refitem:first-child{border-top:0}
.refitem .ri-ic{width:34px;height:34px;flex:0 0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;background:var(--bg2)}
.refitem.done .ri-ic{background:rgba(22,163,74,.14)}
.refitem .ri-m{min-width:0;flex:1 1 auto}
.refitem .ri-m b{display:block;font-size:14.5px}
.refitem .ri-m span{font-size:12.5px;color:var(--mut)}
.refitem .ri-b{flex:0 0 auto}
/* ---- polish v8 ---- */
body{background:radial-gradient(900px 420px at 85% -120px,rgba(37,99,235,.08),transparent 70%),var(--bg);background-attachment:fixed}
.nav{position:sticky;top:0;z-index:6;background:rgba(255,255,255,.88);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.btn,button{transition:filter .15s,transform .05s,background .15s}.btn:active,button:active{transform:translateY(1px)}
.btn:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--pri);outline-offset:2px}
.card,.plan,.fc,.steps div,.stat,.panel{border-radius:12px}
.plan,.fc{transition:border-color .2s,transform .2s}.plan:hover,.fc:hover{border-color:#93b4f5;transform:translateY(-2px)}
textarea{width:100%;padding:11px 12px;margin:5px 0 4px;border-radius:8px;border:1px solid var(--line);background:var(--bg2);color:var(--tx);font:inherit;resize:vertical}
input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select{border-radius:8px}
.hint{display:block;color:var(--dim);font-size:11.5px;margin-top:2px}
.nav .s.n{margin:0}
i.dot{font:700 10.5px var(--mono);font-style:normal;background:var(--pri);color:var(--onpri);border-radius:9px;padding:1px 6px;margin-left:3px}
/* auth */
.auth{max-width:440px;margin:6vh auto 0;padding-bottom:30px}
.auth-logo{display:block;width:84px;margin:0 auto 18px}.auth-logo .pp.big{width:84px;height:84px;margin:0}
.auth .kick{text-align:center}
.ah{font:700 32px/1.1 var(--disp);text-align:center;margin:8px 0 6px}
.asub{color:var(--mut);text-align:center;margin:0 auto 18px;max-width:380px;font-size:14px}
.amsg .alert{margin:0 0 12px}
.acard{padding:22px;margin:0 0 14px;box-shadow:0 18px 40px rgba(15,30,60,.08)}
.acard fieldset{margin-bottom:6px}
.acard form>button,.acard form button:not(.s){margin-top:14px}
.pkpick{margin:10px 0 2px;border:1px solid var(--line);border-radius:12px;background:var(--bg2,rgba(127,127,127,.04))}
.pkpick>summary{cursor:pointer;list-style:none;padding:12px 14px;font-weight:600;font-size:13.5px;display:flex;justify-content:space-between;align-items:center}
.pkpick>summary::-webkit-details-marker{display:none}
.pkpick>summary::after{content:"+";font-size:18px;color:var(--mut)}
.pkpick[open]>summary::after{content:"\\2212"}
.pkpick>summary span{color:var(--mut);font-weight:400}
.pkpick[open]>summary{border-bottom:1px solid var(--line)}
.pkpick .promo,.pkpick fieldset{margin:12px 14px}
.pweye{display:flex;align-items:center;background:#f7f9fc;border:1px solid #d9e2ee;border-radius:12px;padding-right:6px;margin-top:2px}
.pweye:focus-within{border-color:var(--pri);box-shadow:0 0 0 3px rgba(37,99,235,.15);background:#fff}
.pweye>input{flex:1 1 auto;min-width:0;border:none!important;background:transparent!important;box-shadow:none!important;border-radius:12px!important}
.pweye>input:focus{box-shadow:none!important;background:transparent!important;border:none!important}
.pweye-b{flex:0 0 auto;width:auto;min-width:0;background:none;border:none;box-shadow:none;padding:8px;margin:0;color:var(--mut);cursor:pointer;display:flex;align-items:center;border-radius:8px}
.pweye-b:hover{background:transparent;color:var(--tx);filter:none;border:none}
.gbox{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0 2px}
.gwrap{min-height:44px;display:flex;justify-content:center}
.gnote{color:var(--dim);font-size:12px;text-align:center;margin:4px 0 0}
.or{display:flex;align-items:center;gap:10px;color:var(--dim);font:500 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;margin:14px 0 4px}
.or:before,.or:after{content:"";flex:1;height:1px;background:var(--line)}
.alinks{text-align:center;color:var(--mut);font-size:13.5px}
details.more2 summary{cursor:pointer;font-weight:600;color:var(--pri);list-style:none}details.more2 summary::-webkit-details-marker{display:none}
details.more2[open] summary{margin-bottom:8px}
button.o2{background:transparent;color:var(--pri)}
/* akun */
.dhead{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:28px 0 16px}
.dh{font:700 clamp(26px,5vw,38px)/1.05 var(--disp);margin:8px 0 0;letter-spacing:.01em}
.pill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:7px 14px;font:600 12.5px var(--mono);letter-spacing:.04em;border:1px solid var(--line)}
.pill:before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor}
.pill.on{color:var(--ok);border-color:#9fd9b4;background:#e8f7ee}.pill.off{color:var(--mut)}
.bonuses{display:grid;gap:10px;margin:0 0 14px}
.bonus{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:12px;border:1px solid #93b4f5;background:linear-gradient(100deg,#e8f0fe,#f3f7ff 70%)}
.bonus .bi{font-size:28px;line-height:1}.bonus .bt{flex:1;min-width:0}.bonus .bt b{display:block;font:700 17px var(--disp);letter-spacing:.02em}.bonus .bt span{color:var(--mut);font-size:13.5px}.bonus .bt span b{display:inline;font:inherit;color:var(--pri)}
.bonus form button{width:auto;padding:10px 22px}
.dgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.dc{margin:0;display:flex;flex-direction:column}.dc h2{font-size:18px;margin:0 0 8px}
.kvr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line);font-size:14px}
.kvr>b{flex:1}.kvr>span{color:var(--mut);font-size:13px}.kvr b{text-align:right}.kvr.col{flex-direction:column;align-items:stretch}.kvr.col>span{margin-bottom:0}
.next{margin-top:auto;padding:12px 14px;border-radius:10px;background:var(--bg2);border:1px solid var(--line)}.next b{display:block;color:var(--pri);font:700 15px var(--disp);letter-spacing:.03em}.next span{color:var(--mut);font-size:13px}
.dc .next{margin-top:14px}
.btn.wide{width:100%;margin-top:4px}
.btn.s2.o{background:transparent;color:var(--pri)}
.bdg.g{color:#1d4ed8;border-color:#bcd0f7;background:#eaf1fe}
/* admin */
.flash{margin-top:14px}
.bform{padding:4px 16px 16px}
.g4{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:2px 14px}
.segs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 10px}
.segs label{position:relative;cursor:pointer}.segs input{position:absolute;opacity:0}
.segs span{display:inline-block;padding:8px 13px;border-radius:999px;border:1px solid var(--line);background:var(--bg2);font-size:13px;color:var(--mut)}
.segs input:checked+span{border-color:var(--pri);color:var(--pri);background:#e8f0fe}
.segs input:focus-visible+span{outline:2px solid var(--pri)}
.prow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
.picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;max-height:300px;overflow:auto;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--bg2)}
.pick{display:flex;gap:8px;align-items:flex-start;padding:7px 9px;border-radius:8px;cursor:pointer;border:1px solid transparent}
.pick:hover{background:var(--card2)}.pick input{margin-top:4px;accent-color:var(--pri)}
.pick span{font-size:13px;line-height:1.35}.pick small{display:block;color:var(--dim);font:11px var(--mono)}
.pick:has(input:checked){border-color:#93b4f5;background:#eef4ff}
.prev{margin:12px 0;padding:10px 12px;border-radius:8px;border:1px dashed var(--line);color:var(--mut);font-size:13px}
.bform>button{width:auto;min-width:200px}
.upf{display:grid;gap:2px;padding:12px}
.upbox{margin:12px;padding:16px;border:1px dashed #93b4f5;border-radius:12px;background:#f5f8ff}
.uph{display:flex;flex-direction:column;gap:2px;margin-bottom:10px}.uph b{font:700 17px var(--disp);letter-spacing:.02em}
.upick{display:block;position:relative;cursor:pointer}.upick input{position:absolute;inset:0;opacity:0;cursor:pointer}
.upick span{display:block;text-align:center;padding:14px;border-radius:10px;border:1px solid var(--line);background:var(--bg2);font-weight:600}
.upick:hover span{border-color:var(--pri);color:var(--pri)}
.upinfo{margin-top:12px;display:grid;gap:0}.upinfo>div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13.5px}.upinfo span{color:var(--mut)}
.upbar{height:8px;border-radius:6px;background:var(--bg2);border:1px solid var(--line);margin-top:12px;overflow:hidden}.upbar i{display:block;height:100%;width:0;background:var(--pri);transition:width .2s}
.upst{margin-top:8px;font-size:13px}
.mup{padding:0 12px 6px}.mlist{padding:0 12px 12px;display:flex;flex-direction:column;gap:8px}
.mtr{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg2);flex-wrap:wrap}
.mtr .mn{width:22px;text-align:center;color:var(--mut);font:12px var(--mono)}
.mtr .mmeta{flex:1;min-width:120px}.mtr .mmeta b{font-size:14px}.mtr .mmeta small{display:block;color:var(--mut);font-size:12px}
.mtr .msz{color:var(--mut);font-size:12px}
.mtr audio{height:34px;max-width:200px}
#mst{margin-top:8px;font-size:13px}#mname{font-size:12.5px}
#upgo{margin-top:10px;width:100%}.upf .prow{margin-top:8px}.upf .prow button{width:auto}
ol.howto{margin:10px 0 6px;padding-left:20px;color:var(--mut);font-size:13.5px;line-height:1.6}ol.howto li{margin-bottom:6px}ol.howto b{color:var(--tx)}
.mbox .bdg{margin:2px}
@media(max-width:760px){.panel table{min-width:0}#ut{min-width:0}.panel .wrap{-webkit-overflow-scrolling:touch}.herow{grid-template-columns:1fr}.herow .heroimg{order:-1;max-width:120px;justify-self:start}.top{flex-wrap:wrap}.tabs{order:3;width:100%;margin:0}}
/* ===== admin: tabel stack jadi kartu di HP (tidak scroll samping) + zebra di layar lebar ===== */
@media(min-width:601px){.panel table tr:nth-child(2n) td{background:rgba(120,140,170,.045)}.panel td,.panel th{padding:9px 10px}.panel td.mono,.panel th:last-child,.panel td:last-child{text-align:left}}
@media(max-width:600px){
  .panel .wrap{overflow:visible}
  .panel table,.panel tbody,.panel tr,.panel td{display:block;width:auto}
  .panel table tr:first-child{position:absolute;left:-9999px;top:-9999px}
  .panel table tr{border:1px solid var(--line);border-radius:12px;margin:10px 0;padding:10px 14px;background:var(--card)}
  .panel table tr td{border:none;padding:5px 0;font-size:13px}
  .panel table tr td[data-l]{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
  .panel table tr td[data-l]:before{content:attr(data-l);color:var(--dim);font:600 11px var(--font);letter-spacing:.04em;text-transform:uppercase;flex:0 0 auto}
  .panel table tr td:first-child{font-weight:700;font-size:14px;padding-bottom:8px;margin-bottom:4px;border-bottom:1px dashed var(--line)}
  .panel table tr td .mut{opacity:.85;margin-top:2px}
  .panel table tr td .btn,.panel table tr td button{display:inline-flex;margin-top:8px;width:auto}
  .panel table tr td.mono{word-break:break-all}
  .panel .empty{text-align:center;color:var(--dim)}
  .panel .wrap{margin:0 2px}
}
@media(max-width:560px){.nav a.l.h{display:none}.hero{padding-top:36px}.dgrid{grid-template-columns:1fr}.bonus{flex-wrap:wrap}.bonus form{width:100%}.bonus form button{width:100%}.acard{padding:18px}.nav{gap:12px}}
@media(max-width:820px){.dgrid{grid-template-columns:1fr}}

/* tema terang */
.card,.plan,.fc,.panel,.stat,.acard{box-shadow:0 1px 2px rgba(15,30,60,.04),0 6px 18px rgba(15,30,60,.05)}
.nav{border-bottom:1px solid var(--line)}

/* ===== tampilan v11: font Plus Jakarta Sans, tombol & label lebih bersih, rapi di HP ===== */
:root{--font:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--disp:var(--font);--pri2:#1d4ed8;--soft:#eaf1ff;--r:16px}
body{font-family:var(--font);font-size:15px;line-height:1.6;-webkit-font-smoothing:antialiased}
main{padding:0 16px 110px}
h1,h2,h3,.ah,.dh,.price,.paytotal,.stat b{font-family:var(--font);letter-spacing:-.02em}
h1{font-weight:800}h2{font-weight:800;font-size:24px;letter-spacing:-.015em}
.kick{font:700 12px var(--font);letter-spacing:.06em;color:var(--pri)}
.sub,.lead{color:var(--mut)}
/* navigasi: penuh selebar layar, tidak terpotong */
.nav{margin:0 -16px;padding:10px 16px;gap:12px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.92)}
.brand{font:800 15px var(--font);letter-spacing:.08em;gap:8px;white-space:nowrap}.brand span{white-space:nowrap}
.nav a.l{font:600 14px var(--font);letter-spacing:0;color:var(--mut);white-space:nowrap}
.nav .btn.s2{padding:8px 14px}
/* tombol */
.btn,button{font:700 15px/1.2 var(--font);letter-spacing:0;text-transform:none;border-radius:12px;padding:13px 20px;box-shadow:0 1px 0 rgba(0,0,0,.03)}
.btn:hover,button:hover{filter:none;background:var(--pri2);border-color:var(--pri2)}
.btn.o:hover,.btn.s2.o:hover,button.o2:hover{background:var(--soft);color:var(--pri2)}
.btn.s2{padding:9px 15px;font-size:14px;border-radius:10px}
button.s{font:600 13px var(--font);border-radius:9px;padding:7px 12px}
button.n:hover{background:var(--bg2);color:var(--tx);border-color:#c9d5e6}
button.g:hover{background:#15803d;border-color:#15803d}button.r:hover{background:#b91c1c;border-color:#b91c1c}
.btn.wa{border-color:#16a34a;color:#15803d}.btn.wa:hover{background:#e8f7ee;color:#166534;border-color:#16a34a}
/* kartu & isian */
.card,.plan,.fc,.steps div,.stat,.panel,.acard,.md{border-radius:var(--r);border-color:#e1e8f2}
.card{padding:20px}
input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea{border-radius:12px;padding:12px 14px;background:#f7f9fc;border:1px solid #d9e2ee;font:15px var(--font)}
input:focus,select:focus,textarea:focus{outline:none;border-color:var(--pri);box-shadow:0 0 0 3px rgba(37,99,235,.15);background:#fff}
label.f{font:600 13px var(--font);color:var(--tx);margin-top:14px}
.hint{font:500 12px var(--font);color:var(--dim)}
legend,.lbl{font:700 12px var(--font);letter-spacing:.06em;color:var(--mut);text-transform:uppercase;margin:4px 0 8px}
.lbl{display:block;margin-top:12px}
.opt span{border-radius:12px;padding:12px 14px;background:#f7f9fc;border-color:#dbe4ef;transition:border-color .15s,background .15s}
.opt b{font:700 15px var(--font);letter-spacing:0}.opt small{font:500 12.5px var(--font);color:var(--mut)}
.opt input:checked+span{border-color:var(--pri);background:var(--soft);box-shadow:0 0 0 1px var(--pri) inset}
.opts.whos{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}
.newacc{margin:10px 0 4px;padding:14px;border-radius:14px;border:1px dashed #9db8ee;background:#f5f8ff}.newacc[hidden]{display:none}.newacc p{margin:0}
.chk{font-size:13px;color:var(--mut)}
.or{font:600 11.5px var(--font);letter-spacing:.06em}
/* label status */
.bdg{font:700 11.5px var(--font);letter-spacing:0;text-transform:none;border-radius:999px;padding:3px 10px;white-space:nowrap;flex:0 0 auto;align-self:flex-start;line-height:1.5}
.pill{font:700 13px var(--font);letter-spacing:0}
th{font:700 11.5px var(--font);letter-spacing:.04em}
.stat span{font:700 11px var(--font);letter-spacing:.06em}.stat b{font-weight:800}
.mono{font-size:12.5px}
i.dot,.tabs i{font:700 11px var(--font)}
.top{margin:0 -16px 18px;padding:10px 16px}.top .brand{font:800 15px var(--font);letter-spacing:.08em}.top .brand small{font:700 10px var(--font);letter-spacing:.08em}
.tabs a{font:600 14px var(--font);border-radius:10px}.tabs a.on,.tabs a[aria-current]{background:var(--pri);color:#fff}
.alert{border-radius:12px;font-size:14px}
/* beranda */
.hero{padding:40px 0 26px}
.hero h1{font-size:clamp(32px,8vw,56px);line-height:1.05;margin:12px 0}
.lead{font-size:16px}
.facts b,.plan h3,.per,.price span,.tag,.steps div:before,.fc i{font-family:var(--font)}
.plan{padding:22px 20px}.plan h3{font-weight:700;font-size:13px;letter-spacing:.06em}
.price{font-weight:800;font-size:40px;letter-spacing:-.03em}.price span{font-weight:600;font-size:15px}
.per{font-size:13px}.tag{font-weight:800;font-size:11px;letter-spacing:.04em;border-radius:999px;padding:4px 10px}
.plan li{font-size:14px}.plan li:before{border-radius:50%}
.fc{padding:16px}.fc i{width:40px;height:40px;border-radius:12px;background:var(--soft);padding:0}.fc i svg{width:22px;height:22px}
.fc b{font:700 16px var(--font);letter-spacing:0}.fc span{font-size:13.5px;line-height:1.5}
.steps div{padding:16px}.steps div:before{content:counter(s);width:28px;height:28px;border-radius:50%;background:var(--soft);display:inline-flex;align-items:center;justify-content:center;font-weight:800;letter-spacing:0;font-size:13px}
.steps b{font:700 16px var(--font);letter-spacing:0}
.md{border-left-width:4px;padding:14px 16px}.mh b{font:700 16px var(--font);letter-spacing:0}
.faq details{padding:14px 0}.faq summary{font-weight:700}
section{padding:30px 0 6px}
/* akun */
.dhead{padding:22px 0 14px}.dh{font-weight:800}
.dc h2,.hist h2{font-size:18px}
.kvr{font-size:14px}.kvr>b{font-weight:700}
.pends{display:grid;gap:10px;margin:0 0 14px}
.pend{background:#fff;border:1px solid #93b4f5;border-radius:var(--r);padding:16px;box-shadow:0 6px 18px rgba(37,99,235,.08)}
.pend-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.pend-t{font-weight:800;font-size:16px}
.pend-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}.pend-a .s{margin:0}
details.stuck{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}
details.stuck summary{cursor:pointer;font-weight:700;color:#b45309;font-size:14px;list-style:none}details.stuck summary::-webkit-details-marker{display:none}
details.stuck summary:before{content:"\\26A0\\FE0F  "}details.stuck p{margin:8px 0}
.row .btn.s2{margin:0}
.sacc{padding:12px 0;border-top:1px solid var(--line)}.sacc-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.sacc-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:flex-start}
details.more3{flex:0 1 auto}details.more3[open]{flex:1 1 100%}details.more3>summary{display:inline-block;list-style:none;cursor:pointer}details.more3>summary::-webkit-details-marker{display:none}
details.more3[open]>summary{margin-bottom:6px}.subpw{padding:12px;border-radius:12px;background:var(--bg2)}
.sacc-a>.btn{flex:0 0 auto}
.card.hist{padding:0;overflow:hidden}.top form.inl{margin-left:auto}.ph0{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid var(--line)}.ph0 h2{margin:0}
.oi{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid var(--line)}.oi:last-child{border-bottom:0}
.oi-m{display:flex;flex-direction:column;min-width:0}.oi-m b{font-size:14.5px}.oi-m span{font-size:12.5px}
.empty0{padding:18px;margin:0;text-align:center}
.chatcta{border-radius:var(--r)}
/* promo (admin) */
.promof{display:grid;gap:10px;padding:12px}.promof .chk{margin:0}
.durin{display:flex;gap:6px}.durin input{min-width:0;flex:1}.durin select{flex:0 0 78px}
.ptab td{vertical-align:top}.ptab input{min-width:90px}
.promof>*{min-width:0}.promof .tw{overflow:visible}
@media(max-width:700px){
  .promof .g2{grid-template-columns:1fr}
  .ptab,.ptab tbody,.ptab tr,.ptab td{display:block;width:100%;box-sizing:border-box}.ptab thead{display:none}.ptab{table-layout:fixed;min-width:0 !important}.ptab td{padding:4px 0 !important}
  .ptab tr{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 10px}
  .ptab td{padding:4px 0;border:0}.ptab input{min-width:0;width:100%}
  .ptab td:nth-child(2):before{content:"Harga promo (Rp)";display:block;font:600 12px var(--font);color:var(--mut);margin-bottom:4px}
  .ptab td:nth-child(3):before{content:"Bonus";display:block;font:600 12px var(--font);color:var(--mut);margin-bottom:4px}
}
.tabs i.pon{background:#ea580c}
/* promo */
.promo{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:linear-gradient(90deg,#fff1e6,#ffe9f0);border:1px solid #fbc9a8;margin:0 0 14px}
.promo b{display:block;font-weight:800;color:#9a3412}.promo span{font-size:13px;color:#7c2d12}
.promo-i{flex:0 0 auto;width:36px;height:36px;border-radius:50%;background:#ea580c;color:#fff !important;font:800 18px var(--font) !important;display:inline-flex;align-items:center;justify-content:center}
.tag.promo-t{background:#ea580c;color:#fff}
.was{color:var(--dim);text-decoration:line-through;font-weight:600;font-size:14px;margin-top:6px}
.bonusl{display:inline-block;align-self:flex-start;width:fit-content;margin:4px 0 2px;padding:3px 10px;border-radius:999px;background:#fff1e6;color:#c2410c;font-weight:700;font-size:12.5px}
.opt small s{color:var(--dim)}.pbon{display:block;font-style:normal;font-weight:700;color:#c2410c}
/* chat ngambang tidak menutupi isi */
.cfab{width:56px;height:56px;right:16px;bottom:16px;box-shadow:0 8px 22px rgba(37,99,235,.35)}
.ctip{right:82px;bottom:24px}
footer{font-size:13px}
@media(max-width:560px){
  .feat{grid-template-columns:1fr 1fr;gap:10px}.fc{padding:14px}.fc span{font-size:12.5px}.fc b{font-size:15px}
  .steps{grid-template-columns:1fr 1fr;gap:10px}.steps div{padding:14px}.steps span{font-size:12.5px}.steps b{font-size:15px}
  .plans{gap:12px}.price{font-size:36px}
  .hero{padding-top:26px}.herow .heroimg{max-width:96px}
  .nav{gap:10px}.brand{letter-spacing:.06em;font-size:14px}.brand .pp{width:28px;height:28px}
  .card{padding:16px}.dhead{flex-direction:column;align-items:flex-start;gap:10px}
  .opts{grid-template-columns:1fr 1fr}
  .pend-a .btn.s2{flex:1 1 auto}
}
@media(max-width:360px){.feat,.steps{grid-template-columns:1fr}}
`;
const PW_EYE_JS = `<script>(function(){var E='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',O='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.7 10.7 0 0 1 12 20C5 20 1 12 1 12a19.6 19.6 0 0 1 5.1-5.9M9.9 4.2A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a19.5 19.5 0 0 1-2.2 3.2M1 1l22 22"/></svg>';function add(inp){if(inp.dataset.eye)return;inp.dataset.eye="1";var w=document.createElement("span");w.className="pweye";inp.parentNode.insertBefore(w,inp);w.appendChild(inp);var b=document.createElement("button");b.type="button";b.className="pweye-b";b.setAttribute("aria-label","Lihat atau sembunyikan sandi");b.innerHTML=E;b.addEventListener("click",function(){var s=inp.type==="password";inp.type=s?"text":"password";b.innerHTML=s?O:E;});w.appendChild(b);}function run(){document.querySelectorAll("input[type=password]").forEach(add);}if(document.readyState!=="loading")run();else document.addEventListener("DOMContentLoaded",run);})();</script>`;
function layout(title, body, nav = "") {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff"><link rel="icon" type="image/png" href="/logo.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"><title>${esc(title)}</title><style>${CSS}</style></head><body><main>${nav}${body}</main>${PW_EYE_JS}</body></html>`;
}

function fmtRp(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
// paket di bawah 1 hari disimpan sebagai pecahan hari (12 jam = 0.5)
function planLabel(days) {
  const d = Number(days) || 0;
  if (d > 0 && d < 1) return Math.round(d * 24) + " Jam";
  return ({ 1: "1 Hari", 7: "1 Minggu", 30: "1 Bulan" })[d] || d + " Hari";
}
// nilai paket dari form/URL ("0.5", "1", "7"); 0 = tidak valid
function planNum(v) {
  const n = parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) && n > 0 && n <= 3650 ? n : 0;
}
// ===================== Promo (diatur admin: diskon + bonus masa aktif, dengan periode) =====================
// Disimpan di kv 'promo' (JSON). Dibaca sekali per permintaan (cache 15 dtk) ke env._promo, lalu getPlans() memakainya,
// jadi beranda, form daftar, akun, pembuatan pesanan, dan aplikasi otomatis memakai harga/bonus promo yang sama.
let promoCache = { t: 0, v: null };
const MUSIC_PART = 512 * 1024;
let musicCache = { t: 0, v: null };
function musicParse(v) {
  try {
    const o = JSON.parse(v || "{}");
    const tr = Array.isArray(o.tracks) ? o.tracks : [];
    return {
      on: !!o.on,
      tracks: tr.filter((t) => t && t.id).map((t) => ({
        id: String(t.id).replace(/[^A-Za-z0-9]/g, "").slice(0, 16),
        t: String(t.t || "").slice(0, 120),
        a: String(t.a || "").slice(0, 120),
        mime: String(t.mime || "audio/mpeg").slice(0, 40),
        size: Math.max(0, parseInt(t.size, 10) || 0),
      })).slice(0, 100),
    };
  } catch { return { on: false, tracks: [] }; }
}
async function loadMusic(env) {
  if (Date.now() - musicCache.t < 15000 && musicCache.v) return musicCache.v;
  let v = { on: false, tracks: [] };
  try { v = musicParse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'music'").first())?.v); } catch {}
  musicCache = { t: Date.now(), v };
  return v;
}
async function saveMusic(env, m) {
  await env.DB.prepare("INSERT INTO kv(k, v) VALUES('music', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(m)).run();
  musicCache = { t: 0, v: null }; env._music = m;
}
async function apiSuggest(request, env) {
  const u = await authUser(request, env);
  if (!u) return json({ error: "auth" }, 401);
  let b = {}; try { b = await readBody(request); } catch {}
  const body = String(b.text || b.body || "").trim().slice(0, 1000);
  if (body.length < 3) return json({ error: "kosong", detail: "Tulis saranmu dulu." }, 400);
  await env.DB.prepare("INSERT INTO suggestions(uid, uname, body, ts, seen) VALUES(?,?,?,?,0)").bind(u.id, u.username || "", body, Date.now()).run();
  return json({ ok: true });
}
async function apiMusic(env) {
  const m = await loadMusic(env);
  const origin = env._origin || "";
  const out = { on: m.on, tracks: m.on ? m.tracks.map((t) => ({ t: t.t, a: t.a, u: origin + "/music/" + t.id })) : [] };
  return new Response(JSON.stringify(out), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

// ---- unggah lagu (dipotong di browser admin, disimpan di DB, mirip unggah APK) ----
async function adminMusicStart(env, b) {
  const size = parseInt(b.size, 10) || 0, parts = parseInt(b.parts, 10) || 0;
  if (size < 10000 || size > 20 * 1024 * 1024) return { error: "Ukuran lagu tidak wajar (maks 20 MB per lagu)." };
  if (parts !== Math.ceil(size / MUSIC_PART)) return { error: "Jumlah potongan salah." };
  const m = await loadMusic(env);
  if (m.tracks.length >= 100) return { error: "Maksimal 100 lagu." };
  const id = randomToken(12).replace(/[^A-Za-z0-9]/g, "").slice(0, 16) || String(Date.now());
  await env.DB.prepare("INSERT INTO kv(k, v) VALUES('music_up', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v")
    .bind(JSON.stringify({ id, size, parts, mime: String(b.mime || "audio/mpeg").slice(0, 40), t: String(b.t || "").slice(0, 120), a: String(b.a || "").slice(0, 120), ts: Date.now() })).run();
  return { ok: true, id, part: MUSIC_PART };
}
async function adminMusicPart(env, b) {
  let up = null;
  try { up = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'music_up'").first())?.v || "null"); } catch {}
  const n = parseInt(b.n, 10);
  if (!up || up.id !== b.id || !(n >= 0 && n < up.parts)) return { error: "Sesi unggah tidak valid. Pilih lagu lagi." };
  const bytes = b64ToBytes(b.data);
  const want = n === up.parts - 1 ? up.size - n * MUSIC_PART : MUSIC_PART;
  if (bytes.length !== want) return { error: "Potongan " + (n + 1) + " rusak, coba lagi." };
  await env.DB.prepare("INSERT OR REPLACE INTO music_parts(id, n, data) VALUES(?,?,?)").bind(up.id, n, String(b.data)).run();
  return { ok: true };
}
async function adminMusicFinish(env, b) {
  let up = null;
  try { up = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'music_up'").first())?.v || "null"); } catch {}
  if (!up || up.id !== b.id) return { error: "Sesi unggah tidak valid." };
  const cnt = (await env.DB.prepare("SELECT COUNT(*) c FROM music_parts WHERE id = ?").bind(up.id).first())?.c || 0;
  if (cnt !== up.parts) return { error: "Unggahan belum lengkap (" + cnt + "/" + up.parts + "). Ulangi." };
  const m = await loadMusic(env);
  m.tracks.push({ id: up.id, t: up.t || "Lagu", a: up.a || "", mime: up.mime || "audio/mpeg", size: up.size });
  if (!m.tracks.some((x) => x.id !== up.id)) m.on = true; // lagu pertama: langsung aktif
  await saveMusic(env, m);
  await env.DB.prepare("DELETE FROM kv WHERE k = 'music_up'").run();
  return { ok: true, msg: "Lagu \"" + (up.t || "Lagu") + "\" tersimpan (" + (up.size / 1048576).toFixed(1) + " MB)." };
}
async function musicDownload(env, request, p) {
  const m = /^\/music\/([A-Za-z0-9]+)$/.exec(p);
  if (!m) return new Response("not found", { status: 404 });
  const mus = await loadMusic(env);
  const tr = mus.tracks.find((x) => x.id === m[1]);
  if (!tr) return new Response("Lagu tidak ditemukan.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const total = tr.size;
  const partBytes = async (n) => {
    const r = await env.DB.prepare("SELECT data FROM music_parts WHERE id = ? AND n = ?").bind(tr.id, n).first();
    return r ? b64ToBytes(r.data) : new Uint8Array(0);
  };
  const rangeH = request.headers.get("range") || "";
  const rm = /bytes=(\d*)-(\d*)/.exec(rangeH);
  let start = 0, end = total - 1, status = 200;
  if (rm) {
    if (rm[1] === "" && rm[2] !== "") { start = Math.max(0, total - parseInt(rm[2], 10)); }
    else { start = parseInt(rm[1] || "0", 10); if (rm[2] !== "") end = Math.min(end, parseInt(rm[2], 10)); }
    if (start > end || start >= total) return new Response("range", { status: 416, headers: { "content-range": "bytes */" + total } });
    status = 206;
  }
  // Rakit potongan yang diminta jadi SATU buffer lalu kirim sekali (lebih andal untuk MediaPlayer
  // daripada streaming per-potong yang bisa macet/timeout di serverless).
  const first = Math.floor(start / MUSIC_PART), last = Math.floor(end / MUSIC_PART);
  const out = new Uint8Array(end - start + 1);
  let off = 0;
  for (let n = first; n <= last; n++) {
    const chunk = await partBytes(n);
    const base = n * MUSIC_PART;
    const from = n === first ? start - base : 0;
    const to = n === last ? end - base + 1 : chunk.length;
    const slice = chunk.subarray(Math.max(0, from), Math.min(chunk.length, to));
    out.set(slice, off);
    off += slice.length;
  }
  const headers = {
    "content-type": tr.mime || "audio/mpeg",
    "content-length": String(out.length),
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=86400",
  };
  if (status === 206) headers["content-range"] = "bytes " + start + "-" + end + "/" + total;
  return new Response(out, { status, headers });
}
// ---- Video tutorial (halaman akun). Disimpan dipotong di DB, reuse tabel music_parts (id unik). ----
const TUTOR_PART = MUSIC_PART;
let tutorCache = { t: 0, v: null };
function tutorParse(v) {
  try {
    const o = JSON.parse(v || "{}");
    const it = Array.isArray(o.items) ? o.items : [];
    return { items: it.filter((t) => t && t.id).map((t) => ({
      id: String(t.id).replace(/[^A-Za-z0-9]/g, "").slice(0, 16),
      t: String(t.t || "").slice(0, 120),
      mime: String(t.mime || "video/mp4").slice(0, 40),
      size: Math.max(0, parseInt(t.size, 10) || 0),
    })).slice(0, 20) };
  } catch { return { items: [] }; }
}
async function loadTutor(env) {
  if (Date.now() - tutorCache.t < 15000 && tutorCache.v) return tutorCache.v;
  let v = { items: [] };
  try { v = tutorParse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'tutor'").first())?.v); } catch {}
  tutorCache = { t: Date.now(), v };
  return v;
}
async function saveTutor(env, m) {
  await env.DB.prepare("INSERT INTO kv(k, v) VALUES('tutor', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(m)).run();
  tutorCache = { t: 0, v: null };
}
async function adminTutorStart(env, b) {
  const size = parseInt(b.size, 10) || 0, parts = parseInt(b.parts, 10) || 0;
  if (size < 10000 || size > 50 * 1024 * 1024) return { error: "Ukuran video tidak wajar (maks 50 MB per video). Pakai video pendek & kecil." };
  if (parts !== Math.ceil(size / TUTOR_PART)) return { error: "Jumlah potongan salah." };
  const m = await loadTutor(env);
  if (m.items.length >= 20) return { error: "Maksimal 20 video tutorial." };
  const id = randomToken(12).replace(/[^A-Za-z0-9]/g, "").slice(0, 16) || String(Date.now());
  await env.DB.prepare("INSERT INTO kv(k, v) VALUES('tutor_up', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v")
    .bind(JSON.stringify({ id, size, parts, mime: String(b.mime || "video/mp4").slice(0, 40), t: String(b.t || "").slice(0, 120), ts: Date.now() })).run();
  return { ok: true, id, part: TUTOR_PART };
}
async function adminTutorPart(env, b) {
  let up = null;
  try { up = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'tutor_up'").first())?.v || "null"); } catch {}
  const n = parseInt(b.n, 10);
  if (!up || up.id !== b.id || !(n >= 0 && n < up.parts)) return { error: "Sesi unggah tidak valid. Pilih video lagi." };
  const bytes = b64ToBytes(b.data);
  const want = n === up.parts - 1 ? up.size - n * TUTOR_PART : TUTOR_PART;
  if (bytes.length !== want) return { error: "Potongan " + (n + 1) + " rusak, coba lagi." };
  await env.DB.prepare("INSERT OR REPLACE INTO music_parts(id, n, data) VALUES(?,?,?)").bind(up.id, n, String(b.data)).run();
  return { ok: true };
}
async function adminTutorFinish(env, b) {
  let up = null;
  try { up = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'tutor_up'").first())?.v || "null"); } catch {}
  if (!up || up.id !== b.id) return { error: "Sesi unggah tidak valid." };
  const cnt = (await env.DB.prepare("SELECT COUNT(*) c FROM music_parts WHERE id = ?").bind(up.id).first())?.c || 0;
  if (cnt !== up.parts) return { error: "Unggahan belum lengkap (" + cnt + "/" + up.parts + "). Ulangi." };
  const m = await loadTutor(env);
  m.items.push({ id: up.id, t: up.t || "Tutorial", mime: up.mime || "video/mp4", size: up.size });
  await saveTutor(env, m);
  await env.DB.prepare("DELETE FROM kv WHERE k = 'tutor_up'").run();
  return { ok: true, msg: "Video \"" + (up.t || "Tutorial") + "\" tersimpan (" + (up.size / 1048576).toFixed(1) + " MB)." };
}
async function tutorDownload(env, request, p) {
  const mm = /^\/tutor\/([A-Za-z0-9]+)$/.exec(p);
  if (!mm) return new Response("not found", { status: 404 });
  const tut = await loadTutor(env);
  const tr = tut.items.find((x) => x.id === mm[1]);
  if (!tr) return new Response("Video tidak ditemukan.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const total = tr.size;
  const partBytes = async (n) => {
    const r = await env.DB.prepare("SELECT data FROM music_parts WHERE id = ? AND n = ?").bind(tr.id, n).first();
    return r ? b64ToBytes(r.data) : new Uint8Array(0);
  };
  const rangeH = request.headers.get("range") || "";
  const rm = /bytes=(\d*)-(\d*)/.exec(rangeH);
  let start = 0, end = total - 1, status = 200;
  if (rm) {
    if (rm[1] === "" && rm[2] !== "") { start = Math.max(0, total - parseInt(rm[2], 10)); }
    else { start = parseInt(rm[1] || "0", 10); if (rm[2] !== "") end = Math.min(end, parseInt(rm[2], 10)); }
    if (start > end || start >= total) return new Response("range", { status: 416, headers: { "content-range": "bytes */" + total } });
    status = 206;
  }
  const first = Math.floor(start / TUTOR_PART), last = Math.floor(end / TUTOR_PART);
  const out = new Uint8Array(end - start + 1);
  let off = 0;
  for (let n = first; n <= last; n++) {
    const chunk = await partBytes(n);
    const base = n * TUTOR_PART;
    const from = n === first ? start - base : 0;
    const to = n === last ? end - base + 1 : chunk.length;
    const slice = chunk.subarray(Math.max(0, from), Math.min(chunk.length, to));
    out.set(slice, off);
    off += slice.length;
  }
  const headers = {
    "content-type": tr.mime || "video/mp4",
    "content-length": String(out.length),
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=86400",
  };
  if (status === 206) headers["content-range"] = "bytes " + start + "-" + end + "/" + total;
  return new Response(out, { status, headers });
}
const PROMO_EMPTY = { on: false, title: "", pct: 0, bonus_all: 0, prices: {}, bonus: {}, start: 0, end: 0 };
function promoParse(raw) {
  let j = {};
  try { j = JSON.parse(raw || "{}") || {}; } catch {}
  const num = (x, max) => Math.max(0, Math.min(max, Math.round(Number(x) || 0)));
  const map = (m, max) => Object.fromEntries(Object.entries(m && typeof m === "object" ? m : {}).map(([k, v]) => [String(planNum(k) || ""), num(v, max)]).filter(([k, v]) => k && v > 0));
  return { on: !!j.on, title: String(j.title || "").slice(0, 60), pct: num(j.pct, 90), bonus_all: num(j.bonus_all, 365 * DAY_MS),
    prices: map(j.prices, 100000000), bonus: map(j.bonus, 365 * DAY_MS), start: num(j.start, 1e15), end: num(j.end, 1e15) };
}
async function loadPromo(env) {
  if (Date.now() - promoCache.t < 15000 && promoCache.v) return promoCache.v;
  let v = PROMO_EMPTY;
  try { v = promoParse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'promo'").first())?.v); } catch {}
  promoCache = { t: Date.now(), v };
  return v;
}
function promoLive(pr, now = Date.now()) {
  return !!(pr && pr.on && (!pr.start || now >= pr.start) && (!pr.end || now < pr.end));
}
// harga & bonus satu paket menurut promo (null = promo tidak mengubah paket ini)
function promoFor(pr, days, base) {
  const k = String(days);
  let price = base;
  if (pr.prices[k] > 0 && pr.prices[k] < base) price = pr.prices[k];
  else if (pr.pct > 0) price = Math.max(1000, Math.round((base * (100 - pr.pct)) / 100 / 100) * 100);
  if (price >= base) price = base;
  const bonus = pr.bonus[k] > 0 ? pr.bonus[k] : pr.bonus_all;
  return price < base || bonus > 0 ? { price, bonus } : null;
}
function getPlans(env, opt = {}) {
  const pr = opt.noPromo ? null : env._promo;
  const live = promoLive(pr);
  const list = PLANS.map((p) => {
    const key = p.days < 1 ? "PRICE_" + Math.round(p.days * 24) + "H" : "PRICE_" + p.days + "D";
    const ov = parseInt(String(env[key] || "").replace(/[^0-9]/g, ""), 10);
    const base = ov > 0 ? ov : p.price;
    const pm = live ? promoFor(pr, p.days, base) : null;
    // price = yang dibayar; base = harga normal; bonus = tambahan masa aktif (ms) saat lunas
    return { days: p.days, label: planLabel(p.days), price: pm ? pm.price : base, base, bonus: pm ? pm.bonus : 0, promo: !!pm, promoTitle: pm ? (pr.title || "Promo") : "" };
  });
  const best = list.reduce((a, b) => (b.price / b.days < a.price / a.days ? b : a), list[0]);
  list.forEach((p) => (p.best = p === best && list.length > 1));
  return list;
}

// tab Promo di admin
function musicAdmin(env) {
  const m = env._music || { on: false, tracks: [] };
  const st = m.on ? ["aktif", "on"] : ["mati", "off"];
  const rows = m.tracks.map((t, i) => `<div class="mtr">
      <span class="mn">${i + 1}</span>
      <div class="mmeta"><b>${esc(t.t)}</b><small>${(t.size / 1048576).toFixed(1)} MB</small></div>
      <audio controls preload="none" src="/music/${t.id}"></audio>
      <form method="post" action="/admin/act" onsubmit="return confirm('Hapus lagu ini?')"><input type="hidden" name="a" value="music_del"><input type="hidden" name="id" value="${t.id}"><input type="hidden" name="to" value="#musik"><button class="s r">Hapus</button></form>
    </div>`).join("");
  return `<section id="musik" class="panel" data-tab="musik"><div class="ph"><h2>Musik</h2><span class="mut">Status: <span class="bdg ${st[1]}">${st[0]}</span> &middot; ${m.tracks.length} lagu<br>Unggah file lagu (mp3 / m4a, maks 20 MB). Lagu disimpan di server dan langsung muncul di aplikasi tanpa update APK.<br><b style="color:#b45309">Penting:</b> hanya unggah lagu bebas-royalti / Creative Commons / milikmu / berlisensi (sumber gratis: Pixabay Music, Free Music Archive, YouTube Audio Library). Jangan unggah lagu hasil download dari YouTube/Spotify &mdash; itu melanggar hak cipta.</span></div>
    <div class="mup">
      <input type="file" id="mf" accept="audio/*" multiple hidden>
      <div class="prow"><button class="s" id="mpick" type="button">Pilih lagu (bisa banyak)</button><span id="mname" class="mut"></span></div>
      <div class="mut" style="font-size:12px;margin-top:4px">Judul otomatis dari nama file. Pilih beberapa file sekaligus untuk unggah banyak lagu.</div>
      <div id="mbar" class="upbar" hidden><i id="mfill"></i></div>
      <div id="mst" class="mut"></div>
    </div>
    <form method="post" action="/admin/act" style="padding:4px 12px 12px"><input type="hidden" name="a" value="music_on"><input type="hidden" name="to" value="#musik">
      <label class="pick"><input type="checkbox" name="on" value="1" ${m.on ? "checked" : ""} onchange="this.form.submit()"><span><b>Musik aktif</b> (tampil &amp; bisa diputar di aplikasi)</span></label>
    </form>
    <div class="mlist">${rows || '<div class="empty" style="padding:14px">Belum ada lagu. Unggah lagu pertama di atas.</div>'}</div>
  </section>`;
}
function tutorAdmin(env) {
  const m = env._tutor || { items: [] };
  const rows = m.items.map((t, i) => `<div class="mtr">
      <span class="mn">${i + 1}</span>
      <div class="mmeta"><b>${esc(t.t)}</b><small>${(t.size / 1048576).toFixed(1)} MB</small></div>
      <video controls preload="none" src="/tutor/${t.id}" style="max-width:220px;border-radius:10px;background:#000"></video>
      <form method="post" action="/admin/act" onsubmit="return confirm('Hapus video ini?')"><input type="hidden" name="a" value="tutor_del"><input type="hidden" name="id" value="${t.id}"><input type="hidden" name="to" value="#tutor"><button class="s r">Hapus</button></form>
    </div>`).join("");
  return `<section id="tutor" class="panel" data-tab="tutor"><div class="ph"><h2>Video tutorial</h2><span class="mut">${m.items.length} video &middot; tampil di halaman <b>Akun</b> pembeli setelah login.<br>Unggah file video (mp4, <b>maks 50 MB</b> per video). <b style="color:#b45309">Penting:</b> pakai video <b>pendek &amp; kecil</b> (mis. 480p) &mdash; video disimpan di database, kalau terlalu besar bisa penuh / biaya naik. Hanya unggah video milikmu sendiri.</span></div>
    <div class="mup">
      <input type="file" id="tf" accept="video/*" multiple hidden>
      <div class="prow"><button class="s" id="tpick" type="button">Pilih video (bisa banyak)</button><span id="tname" class="mut"></span></div>
      <div class="mut" style="font-size:12px;margin-top:4px">Judul otomatis dari nama file.</div>
      <div id="tbar" class="upbar" hidden><i id="tfill"></i></div>
      <div id="tst" class="mut"></div>
    </div>
    <div class="mlist">${rows || '<div class="empty" style="padding:14px">Belum ada video tutorial. Unggah video pertama di atas.</div>'}</div>
  </section>`;
}
function promoAdmin(env) {
  const pr = env._promo || PROMO_EMPTY;
  const now = Date.now();
  const toIn = (ms) => (ms ? new Date(ms + 7 * 3600000).toISOString().slice(0, 16) : "");
  const durIn = (ms) => (ms > 0 && ms % DAY_MS === 0 ? [ms / DAY_MS, "d"] : ms > 0 ? [Math.round(ms / 3600000), "h"] : ["", "h"]);
  const unitSel = (name, u) => `<select name="${name}"><option value="h"${u === "h" ? " selected" : ""}>jam</option><option value="d"${u === "d" ? " selected" : ""}>hari</option></select>`;
  const st = !pr.on ? ["mati", "off"] : pr.end && now >= pr.end ? ["sudah berakhir", "off"] : pr.start > now ? ["terjadwal mulai " + fmtDate(pr.start), "pri"] : ["berjalan" + (pr.end ? " sampai " + fmtDate(pr.end) : ""), "on"];
  const [ban, bau] = durIn(pr.bonus_all);
  const rows = getPlans(env, { noPromo: true }).map((pl) => {
    const k = String(pl.days);
    const [bn, bu] = durIn(pr.bonus[k] || 0);
    const res = promoFor(pr, pl.days, pl.base);
    return `<tr><td><b>${esc(pl.label)}</b><div class="mut">normal Rp ${fmtRp(pl.base)}</div></td>
      <td><input name="pp_${k}" inputmode="numeric" placeholder="ikut diskon %" value="${pr.prices[k] || ""}"></td>
      <td><div class="durin"><input name="pb_${k}" inputmode="numeric" placeholder="ikut semua" value="${bn}">${unitSel("pu_" + k, bu)}</div></td>
      <td class="mut">${res ? `bayar <b>Rp ${fmtRp(res.price)}</b>${res.bonus ? `<br>dapat ${esc(pl.label)} + ${durLabel(res.bonus)}` : ""}` : "normal"}</td></tr>`;
  }).join("");
  return `<section id="promo" class="panel" data-tab="promo"><div class="ph"><h2>Promo &amp; diskon</h2><span class="mut">Status: <span class="bdg ${st[1]}">${st[0]}</span><br>Potong harga dan/atau tambah bonus masa aktif untuk pesanan yang dibuat selama promo berjalan. Bonus masuk otomatis saat pesanan lunas. Pesanan yang sudah dibuat tidak berubah.</span></div>
    <form method="post" action="/admin/act" class="promof"><input type="hidden" name="a" value="promo_save"><input type="hidden" name="to" value="#promo">
      <label class="chk"><input type="checkbox" name="on" value="1"${pr.on ? " checked" : ""}><span><b>Promo aktif</b></span></label>
      <label class="f">Nama promo (tampil ke pembeli)<input name="title" maxlength="60" placeholder="mis. Promo Akhir Tahun" value="${esc(pr.title)}"></label>
      <div class="g2"><label class="f">Mulai (WIB) &middot; kosong = sekarang<input type="datetime-local" name="start" value="${toIn(pr.start)}"></label>
        <label class="f">Selesai (WIB) &middot; kosong = sampai dimatikan<input type="datetime-local" name="end" value="${toIn(pr.end)}"></label></div>
      <div class="g2"><label class="f">Diskon semua paket (%)<input name="pct" inputmode="numeric" placeholder="mis. 20" value="${pr.pct || ""}"></label>
        <label class="f">Bonus semua paket<div class="durin"><input name="ball_n" inputmode="numeric" placeholder="mis. 1" value="${ban}">${unitSel("ball_u", bau)}</div></label></div>
      <div class="lbl">Atur per paket (opsional, mengalahkan isian "semua paket")</div>
      <div class="tw"><table class="ptab"><thead><tr><th>Paket</th><th>Harga promo (Rp)</th><th>Bonus</th><th>Jadinya (tersimpan)</th></tr></thead><tbody>${rows}</tbody></table></div>
      <button>Simpan promo</button></form>
    ${pr.on ? `<form method="post" action="/admin/act" style="padding:0 12px 12px"><input type="hidden" name="a" value="promo_off"><input type="hidden" name="to" value="#promo"><button class="s r" onclick="return confirm('Matikan promo sekarang?')">Matikan promo</button></form>` : ""}
  </section>`;
}

// teks harga & bonus promo untuk tampilan
const bonusTxt = (ms) => (ms > 0 ? "bonus +" + durLabel(ms) : "");
const planLabelB = (p) => p.label + (p.bonus > 0 ? " + " + bonusTxt(p.bonus) : "");
const orderLabel = (o) => planLabel(o.days) + (o.bonus_ms > 0 ? " + " + bonusTxt(o.bonus_ms) : "");
function optPrice(p) { // isi kecil di kotak pilihan paket
  return `${p.price < p.base ? `<s>Rp ${fmtRp(p.base)}</s> ` : ""}Rp ${fmtRp(p.price)}${p.bonus > 0 ? `<em class="pbon">+${durLabel(p.bonus)}</em>` : ""}`;
}
function promoBanner(env) {
  const pr = env._promo;
  if (!promoLive(pr)) return "";
  const plans = getPlans(env).filter((p) => p.promo);
  if (!plans.length) return "";
  const maxCut = Math.max(0, ...plans.map((p) => Math.round(((p.base - p.price) / p.base) * 100)));
  const anyBonus = plans.some((p) => p.bonus > 0);
  const what = [maxCut > 0 ? "diskon sampai " + maxCut + "%" : "", anyBonus ? "bonus masa aktif" : ""].filter(Boolean).join(" + ");
  return `<div class="promo"><span class="promo-i">%</span><div><b>${esc(pr.title || "Promo")}</b><span>${what}${pr.end ? " &middot; berakhir " + fmtDate(pr.end) : ""}</span></div></div>`;
}

// ===================== WEB: daftar / masuk / OTP / akun =====================
const OTP_TTL = 10 * 60 * 1000;
const WEB_SESSION_DAYS = 7;

function normEmail(raw) {
  const e = String(raw || "").trim().toLowerCase();
  const m = /^([a-z0-9._%+-]{1,64})@([a-z0-9.-]{1,190}\.[a-z]{2,})$/.exec(e);
  if (!m) return null;
  let local = m[1], dom = m[2];
  if (dom === "googlemail.com") dom = "gmail.com";
  local = local.split("+")[0];
  if (dom === "gmail.com") local = local.replace(/\./g, "");
  if (!local) return null;
  return { email: e, key: local + "@" + dom };
}
function maskEmail(e) {
  const [l, d] = String(e).split("@");
  return (l.length <= 2 ? l[0] + "*" : l.slice(0, 2) + "***") + "@" + d;
}
// mask nama teman di riwayat ajakan (privasi): tampilkan awalnya saja
function maskName(s) {
  s = String(s || "").trim();
  if (!s) return "Teman";
  if (s.length <= 2) return s[0] + "***";
  return s.slice(0, 3) + "***";
}
function getCookie(request, name) {
  const m = new RegExp("(?:^|;\\s*)" + name + "=([^;]+)").exec(request.headers.get("cookie") || "");
  return m ? m[1] : "";
}
async function webUser(request, env) {
  const t = getCookie(request, "ws");
  if (!t) return null;
  const h = await sha256Hex("w:" + t);
  const u = await env.DB.prepare("SELECT u.* FROM wsess s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires > ?").bind(h, Date.now()).first();
  if (!u || u.banned) return null;
  return u;
}
async function webSessionRedirect(env, userId, to) {
  const token = randomToken();
  await env.DB.prepare("DELETE FROM wsess WHERE expires < ?").bind(Date.now()).run();
  await env.DB.prepare("INSERT INTO wsess(hash, user_id, expires) VALUES(?, ?, ?)")
    .bind(await sha256Hex("w:" + token), userId, Date.now() + WEB_SESSION_DAYS * 86400000).run();
  return new Response(null, { status: 303, headers: { location: to, "set-cookie": `ws=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${WEB_SESSION_DAYS * 86400}` } });
}

// ===================== RESELLER =====================
const RS_COOKIE_DAYS = 14;
async function rsUser(request, env) {
  const t = getCookie(request, "rs");
  if (!t) return null;
  const h = await sha256Hex("r:" + t);
  const r = await env.DB.prepare("SELECT rl.* FROM rsess s JOIN resellers rl ON rl.id = s.reseller_id WHERE s.hash = ? AND s.expires > ?").bind(h, Date.now()).first();
  if (!r || r.banned) return null;
  return r;
}
async function rsSession(env, rid, to) {
  const token = randomToken();
  await env.DB.prepare("DELETE FROM rsess WHERE expires < ?").bind(Date.now()).run();
  await env.DB.prepare("INSERT INTO rsess(hash, reseller_id, expires) VALUES(?, ?, ?)").bind(await sha256Hex("r:" + token), rid, Date.now() + RS_COOKIE_DAYS * 86400000).run();
  return new Response(null, { status: 303, headers: { location: to, "set-cookie": `rs=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${RS_COOKIE_DAYS * 86400}` } });
}
async function rsRates(env) {
  const rows = await env.DB.prepare("SELECT k, v FROM kv WHERE k IN ('rs_rate_hour','rs_rate_day')").all();
  const kv = Object.fromEntries((rows.results || []).map((r) => [r.k, r.v]));
  return { hour: Math.max(0, parseInt(kv.rs_rate_hour, 10) || 0), day: Math.max(0, parseInt(kv.rs_rate_day, 10) || 0) };
}
async function rsTxLog(env, rid, kind, amount, saldoAfter, note) {
  try { await env.DB.prepare("INSERT INTO rs_tx(reseller_id, ts, kind, amount, saldo_after, note) VALUES(?,?,?,?,?,?)").bind(rid, Date.now(), kind, amount, saldoAfter, String(note || "").slice(0, 140)).run(); } catch {}
}
// paket reseller (sama gaya pembeli): 12 jam, 1 hari, 7 hari. Harga dihitung dari tarif per jam/hari yang diset admin.
function rsPlans(rates) {
  const h = Math.max(0, rates.hour || 0), d = Math.max(0, rates.day || 0);
  const perDay = d > 0 ? d : (h > 0 ? h * 24 : 0);
  const cost12 = h > 0 ? h * 12 : (d > 0 ? Math.round(d / 2) : 0);
  return [
    { key: "12j", label: "12 jam", ms: 12 * 3600000, cost: cost12 },
    { key: "1h", label: "1 hari", ms: 86400000, cost: perDay },
    { key: "7h", label: "7 hari", ms: 7 * 86400000, cost: perDay * 7 },
  ];
}
function rsPlanOf(plans, key) { return plans.find((p) => p.key === key) || null; }

async function rsCreateAccount(env, rs, b) {
  const username = normUser(b.username);
  const pw = String(b.password || "");
  if (!USER_RE.test(username)) return { error: "Username tidak valid (3-20 huruf/angka)." };
  if (pw.length < 8 || pw.length > 100) return { error: "Password minimal 8 karakter." };
  const pl = rsPlanOf(rsPlans(await rsRates(env)), b.plan);
  if (!pl) return { error: "Paket tidak dikenali." };
  if (pl.cost <= 0) return { error: "Harga paket belum diatur admin." };
  if (await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(username).first()) return { error: "Username sudah dipakai." };
  const deducted = await env.DB.prepare("UPDATE resellers SET saldo = saldo - ? WHERE id = ? AND saldo >= ? RETURNING saldo").bind(pl.cost, rs.id, pl.cost).first();
  if (!deducted) return { error: "Saldo tidak cukup. Paket " + pl.label + " butuh Rp " + fmtRp(pl.cost) + "." };
  const now = Date.now();
  await env.DB.prepare("INSERT INTO users(username, pass, contact, vip_until, created, reseller_id) VALUES(?,?,?,?,?,?)").bind(username, await hashPassword(pw), "", now + pl.ms, now, rs.id).run();
  const nu = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
  if (nu) await vipLog(env, nu.id, now, pl.ms, "reseller");
  await rsTxLog(env, rs.id, "buat", -pl.cost, deducted.saldo, "buat " + username + " (" + pl.label + ")");
  return { ok: "Akun " + username + " dibuat, aktif " + pl.label + ". Saldo kepotong Rp " + fmtRp(pl.cost) + "." };
}
async function rsExtendAccount(env, rs, b) {
  const username = normUser(b.username);
  const pl = rsPlanOf(rsPlans(await rsRates(env)), b.plan);
  if (!pl) return { error: "Paket tidak dikenali." };
  if (pl.cost <= 0) return { error: "Harga paket belum diatur admin." };
  const target = await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE AND reseller_id = ?").bind(username, rs.id).first();
  if (!target) return { error: "Akun tidak ketemu atau bukan akun buatanmu." };
  const deducted = await env.DB.prepare("UPDATE resellers SET saldo = saldo - ? WHERE id = ? AND saldo >= ? RETURNING saldo").bind(pl.cost, rs.id, pl.cost).first();
  if (!deducted) return { error: "Saldo tidak cukup. Paket " + pl.label + " butuh Rp " + fmtRp(pl.cost) + "." };
  const now = Date.now();
  await env.DB.prepare("UPDATE users SET vip_until = MAX(vip_until, ?) + ? WHERE id = ?").bind(now, pl.ms, target.id).run();
  await vipLog(env, target.id, now, pl.ms, "reseller");
  await rsTxLog(env, rs.id, "perpanjang", -pl.cost, deducted.saldo, "perpanjang " + username + " (" + pl.label + ")");
  return { ok: "Akun " + username + " diperpanjang " + pl.label + ". Saldo kepotong Rp " + fmtRp(pl.cost) + "." };
}
async function rsTopupOrder(env, rs, b) {
  const amount = Math.max(1000, Math.min(50000000, parseInt(b.amount, 10) || 0));
  const now = Date.now();
  const r = await env.DB.prepare("INSERT INTO orders(user_id, username, days, price, ts, status, reseller_id) VALUES(0,?,0,?,?, 'pending', ?) RETURNING id").bind(rs.username, amount, now, rs.id).first();
  return r ? r.id : 0;
}

const rsNav = `<nav class="nav"><a class="brand" href="/reseller"><img class="pp" src="/logo.png" alt="">PROXY PIDZ</a><span class="l" style="opacity:.7">Reseller</span></nav>`;
function rsLoginPage(msg) {
  return page(layout("Masuk Reseller - Proxy Pidz", `${rsNav}
  <div style="min-height:72vh;display:flex;align-items:center;justify-content:center;padding:20px 16px">
    <div style="width:100%;max-width:400px;text-align:center">
      <div class="kick">Panel Reseller</div><h2 style="margin:6px 0 14px">Masuk</h2>
      ${msg || ""}
      <form method="post" action="/reseller/login" class="card" style="display:grid;gap:12px;padding:18px;text-align:left">
        <label class="f">Username<input name="username" required style="width:100%"></label>
        <label class="f">Password<input name="password" type="password" required style="width:100%"></label>
        <button class="btn">Masuk</button>
        <p class="mut" style="margin:2px 0 0">Belum punya akun reseller? Hubungi admin.</p>
      </form>
    </div>
  </div>`));
}
async function rsLogin(request, env) {
  const b = await readBody(request);
  const username = normUser(b.username);
  const rs = await env.DB.prepare("SELECT * FROM resellers WHERE username = ? COLLATE NOCASE").bind(username).first();
  if (!rs || rs.banned || !(await verifyPassword(String(b.password || ""), rs.pass))) return rsLoginPage(bad("Username atau password salah."));
  return rsSession(env, rs.id, "/reseller");
}
async function rsDashboard(env, rs, qs) {
  const rates = await rsRates(env);
  const fresh = await env.DB.prepare("SELECT saldo FROM resellers WHERE id = ?").bind(rs.id).first();
  const saldo = fresh ? fresh.saldo : rs.saldo;
  const txs = ((await env.DB.prepare("SELECT ts, kind, amount, saldo_after, note FROM rs_tx WHERE reseller_id = ? ORDER BY id DESC LIMIT 20").bind(rs.id).all()).results) || [];
  const accs = ((await env.DB.prepare("SELECT username, vip_until FROM users WHERE reseller_id = ? ORDER BY id DESC LIMIT 30").bind(rs.id).all()).results) || [];
  const msg = qs.get("ok") ? okMsg(qs.get("ok")) : qs.get("err") ? bad(qs.get("err")) : "";
  const kindLabel = { buat: "Buat akun", perpanjang: "Perpanjang", topup: "Top-up saldo" };
  const sisa = (until) => { const ms = until - Date.now(); if (ms <= 0) return ""; const d = Math.floor(ms / 86400000); const h = Math.floor((ms % 86400000) / 3600000); return d > 0 ? d + " hari" + (h ? " " + h + " jam" : "") : (h > 0 ? h + " jam" : "<1 jam"); };
  const txRows = txs.length ? txs.map((t) => `<tr><td>${esc(fmtDate(t.ts))}</td><td>${esc(kindLabel[t.kind] || t.kind)}</td><td style="color:${t.amount < 0 ? "var(--bad)" : "var(--ok)"}">${t.amount < 0 ? "-" : "+"}Rp ${fmtRp(Math.abs(t.amount))}</td><td>Rp ${fmtRp(t.saldo_after)}</td><td class="mut">${esc(t.note || "")}</td></tr>`).join("") : `<tr><td colspan="5" class="mut">Belum ada transaksi.</td></tr>`;
  const accRows = accs.length ? accs.map((a) => `<tr><td>${esc(a.username)}</td><td>${a.vip_until > Date.now() ? '<span class="bdg on">aktif</span> ' + esc(sisa(a.vip_until)) : '<span class="bdg off">habis</span>'}</td></tr>`).join("") : `<tr><td colspan="2" class="mut">Belum ada akun.</td></tr>`;
  const plans = rsPlans(rates);
  const planOpts = plans.map((p) => `<option value="${p.key}">${p.label} &mdash; ${p.cost > 0 ? "Rp " + fmtRp(p.cost) : "harga belum diatur"}</option>`).join("");
  const rateInfo = "Harga paket: " + plans.map((p) => p.label + " " + (p.cost > 0 ? "Rp " + fmtRp(p.cost) : "-")).join(" &middot; ");
  return page(layout("Panel Reseller - Proxy Pidz", `${rsNav}
  <section class="pay" style="max-width:640px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><div class="kick">Reseller</div><h2 style="margin:4px 0 0">${esc(rs.username)}</h2></div>
      <form method="post" action="/reseller/keluar" class="inl"><button class="s n">Keluar</button></form>
    </div>
    ${msg}
    <div class="card" style="padding:16px;margin:12px 0"><div class="mut">Saldo kamu</div><div style="font:700 34px/1.1 var(--disp);margin:4px 0">Rp ${fmtRp(saldo)}</div><div class="mut">${rateInfo}</div>
      <details style="margin-top:12px"><summary style="cursor:pointer;color:var(--acc)">Isi saldo (top-up)</summary>
        <form method="post" action="/reseller/topup" style="display:flex;gap:8px;margin-top:10px;align-items:stretch">
          <input name="amount" inputmode="numeric" placeholder="Nominal, mis. 50000" required style="flex:1 1 auto;min-width:0">
          <button class="btn" style="margin:0">Bayar</button></form>
        <p class="mut" style="margin:6px 0 0">Bayar QRIS otomatis. Saldo nambah sendiri begitu pembayaran masuk.</p></details>
    </div>
    <div class="card" style="padding:16px;margin:12px 0"><h3 style="margin:0 0 10px">Buat akun baru</h3>
      <form method="post" action="/reseller/buat" style="display:grid;gap:8px">
        <input name="username" placeholder="Username pelanggan" required>
        <input name="password" placeholder="Password (min 8)" required>
        <select name="plan">${planOpts}</select>
        <button class="btn" style="margin:0">Buat akun</button></form>
    </div>
    <div class="card" style="padding:16px;margin:12px 0"><h3 style="margin:0 0 10px">Perpanjang akun</h3>
      <form method="post" action="/reseller/perpanjang" style="display:grid;gap:8px">
        <input name="username" placeholder="Username pelanggan (yang kamu buat)" required>
        <select name="plan">${planOpts}</select>
        <button class="btn" style="margin:0">Perpanjang</button></form>
    </div>
    <div class="card" style="padding:16px;margin:12px 0"><h3 style="margin:0 0 10px">Akun pelanggan (${accs.length})</h3>
      <table><tr><th>Username</th><th>Status</th></tr>${accRows}</table></div>
    <div class="card" style="padding:16px;margin:12px 0"><h3 style="margin:0 0 10px">Riwayat transaksi</h3>
      <table><tr><th>Waktu</th><th>Jenis</th><th>Jumlah</th><th>Saldo</th><th>Catatan</th></tr>${txRows}</table></div>
  </section>`));
}
async function rsBayarPage(env, rs, id) {
  let o = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND reseller_id = ?").bind(id, rs.id).first();
  if (!o) return new Response(null, { status: 303, headers: { location: "/reseller" } });
  if (o.status === "paid") return new Response(null, { status: 303, headers: { location: "/reseller?ok=" + encodeURIComponent("Top-up Rp " + fmtRp(o.price) + " berhasil, saldo sudah bertambah.") } });
  if (o.status !== "pending") return new Response(null, { status: 303, headers: { location: "/reseller" } });
  if (!payOn(env) || qrisProblem(env.QRIS_STATIC)) return page(layout("Top-up - Proxy Pidz", `${rsNav}<section class="pay"><h2>Top-up Rp ${fmtRp(o.price)}</h2>${bad("Pembayaran QRIS otomatis belum aktif. Hubungi admin untuk isi saldo manual.")}<p><a class="btn o" href="/reseller">Kembali</a></p></section>`));
  o = await payAssign(env, o);
  if (!o) return page(layout("Top-up - Proxy Pidz", `${rsNav}<section class="pay"><h2>Top-up</h2>${bad("Sedang banyak pembayaran dengan nominal sama. Coba lagi sebentar.")}<p><a class="btn o" href="/reseller">Kembali</a></p></section>`));
  const qr = qrisAmount(env.QRIS_STATIC, o.pay_total);
  const merchant = qrisMerchant(env.QRIS_STATIC);
  return page(layout("Top-up saldo #" + o.id + " - Proxy Pidz", `${rsNav}
  <section class="pay">
    <div class="kick">Top-up saldo reseller</div><h2 style="margin-top:8px">Scan untuk bayar</h2>
    <div class="card paycard">
      <div class="qrbox"><img id="qr" alt="QRIS top-up #${o.id}"><p>${esc(merchant ? "QRIS " + merchant : "QRIS")}</p></div>
      <div class="paytotal" id="total">Rp ${fmtRp(o.pay_total)}</div>
      <p class="mut">Bayar <b>tepat Rp ${fmtRp(o.pay_total)}</b> supaya langsung terdeteksi. Saldo yang masuk: <b>Rp ${fmtRp(o.price)}</b>.</p>
      <div class="paystate" id="state"><span class="pdot"></span><span id="stateText">Menunggu pembayaran</span></div>
      <div class="row"><a class="btn" id="save" download="QRIS-topup-${o.id}.png">Simpan gambar QR</a><a class="btn o" href="/reseller">Kembali</a></div>
      <form method="post" action="/reseller/bayar/${o.id}/batal" onsubmit="return confirm('Batalkan top-up ini? Jangan dibatalkan kalau sudah terlanjur bayar.')" style="margin:14px 0 0;padding-top:14px;border-top:1px solid var(--line)"><button class="s n">Batalkan top-up</button></form>
    </div>
  </section>
  <style>.paycard{max-width:440px}.qrbox{background:#fff;border-radius:12px;padding:14px;max-width:300px;margin:0 auto 14px}.qrbox img{display:block;width:100%;aspect-ratio:1;image-rendering:pixelated}.qrbox p{margin:8px 0 0;text-align:center;color:#1a1a1a;font-weight:600;font-size:14px}.paytotal{font:700 40px/1.1 var(--disp);margin:6px 0 8px;font-variant-numeric:tabular-nums}.paystate{display:flex;align-items:center;gap:10px;font-weight:600;margin:6px 0 2px}.pdot{width:10px;height:10px;border-radius:50%;background:#e0a33a}.paystate.ok{color:var(--ok)}.paystate.ok .pdot{background:var(--ok)}</style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
  <script>(function(){var QR=${JSON.stringify(qr)},ID=${o.id},done=false;try{var q=qrcode(0,'M');q.addData(QR);q.make();var u=q.createDataURL(8,4);document.getElementById('qr').src=u;document.getElementById('save').href=u;}catch(e){}
  function poll(){if(done)return;fetch('/reseller/bayar/'+ID+'/status',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){if(d.paid){done=true;document.getElementById('state').className='paystate ok';document.getElementById('stateText').textContent='Lunas! Saldo bertambah.';setTimeout(function(){location.href='/reseller?ok='+encodeURIComponent('Top-up berhasil, saldo sudah bertambah.')},1200);}else{setTimeout(poll,3000);}}).catch(function(){setTimeout(poll,4000)});}
  setTimeout(poll,3000);})();</script>`));
}
async function rsBayarStatus(env, rs, id) {
  const o = await env.DB.prepare("SELECT status FROM orders WHERE id = ? AND reseller_id = ?").bind(id, rs.id).first();
  return json({ paid: !!(o && o.status === "paid") });
}
async function rsBayarCancel(env, rs, id) {
  await env.DB.prepare("UPDATE orders SET status = 'cancel' WHERE id = ? AND reseller_id = ? AND status = 'pending'").bind(id, rs.id).run();
  try { await env.DB.prepare("DELETE FROM payamt WHERE order_id = ?").bind(id).run(); } catch {}
  return new Response(null, { status: 303, headers: { location: "/reseller?ok=" + encodeURIComponent("Top-up dibatalkan.") } });
}

async function otpCreate(env, purpose, userId, data) {
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
  const salt = randomToken(8);
  const hash = await sha256Hex(salt + ":" + code);
  await env.DB.prepare("DELETE FROM otps WHERE expires < ?").bind(Date.now()).run();
  await env.DB.prepare("INSERT INTO otps(purpose, user_id, data, salt, hash, expires, tries) VALUES(?,?,?,?,?,?,0)")
    .bind(purpose, userId || 0, JSON.stringify(data || {}), salt, hash, Date.now() + OTP_TTL).run();
  const r = await env.DB.prepare("SELECT id FROM otps WHERE salt = ? AND hash = ?").bind(salt, hash).first();
  return { id: r.id, code };
}
async function otpCheck(env, id, purpose, code) {
  id = parseInt(id, 10) || 0;
  const o = await env.DB.prepare("SELECT * FROM otps WHERE id = ? AND purpose = ?").bind(id, purpose).first();
  if (!o) return null;
  if (o.expires < Date.now() || o.tries >= 5) {
    await env.DB.prepare("DELETE FROM otps WHERE id = ?").bind(id).run();
    return null;
  }
  await env.DB.prepare("UPDATE otps SET tries = tries + 1 WHERE id = ?").bind(id).run();
  const good = safeEq(await sha256Hex(o.salt + ":" + String(code || "").trim()), o.hash);
  if (!good) return null;
  await env.DB.prepare("DELETE FROM otps WHERE id = ?").bind(id).run();
  return o;
}
async function sendOtp(env, to, code, purpose) {
  if (typeof env.sendMail !== "function") throw new Error("mail_off");
  const subj = { register: "Kode verifikasi pendaftaran", login: "Kode login", reset: "Kode reset password", link: "Kode tautkan email" }[purpose] || "Kode verifikasi";
  await env.sendMail({
    to,
    subject: `${code} - ${subj} Proxy Pidz`,
    text: `Kode OTP kamu: ${code}\n\nBerlaku 10 menit. Jangan berikan kode ini ke siapa pun, termasuk admin.\nAbaikan email ini kalau bukan kamu yang meminta.`,
  });
}

function homePage(env, msg = "", selDays = 0, user = null) {
  const plans = getPlans(env);
  const who = user
    ? `<a class="btn s2" href="/akun">Akun: ${esc(user.username)}</a>`
    : `<a class="l" href="/masuk">Masuk</a><a class="btn s2" href="/daftar">Daftar</a>`;
  const nav = `<nav class="nav"><a class="brand" href="/"><img class="pp" src="/logo.png" alt="">PROXY PIDZ</a><a class="l h" href="#fitur">Fitur</a><a class="l h" href="#mode">Mode</a><a class="l h" href="#paket">Harga</a><a class="l h" href="#cara">Cara beli</a>${who}</nav>`;
  const buyHref = (d) => (user ? `/akun?plan=${d}#beli` : `/daftar?plan=${d}`);
  const planCards = plans.map((p) => `
    <article class="plan${p.best ? " best" : ""}">
      ${p.promo ? `<span class="tag promo-t">${p.price < p.base ? "Hemat " + Math.round(((p.base - p.price) / p.base) * 100) + "%" : "Bonus"}</span>` : p.best ? '<span class="tag">Paling hemat</span>' : ""}
      <h3>${esc(p.label)}</h3>
      ${p.price < p.base ? `<div class="was">Rp ${fmtRp(p.base)}</div>` : ""}
      <div class="price"><span>Rp</span>${fmtRp(p.price)}</div>
      ${p.bonus > 0 ? `<div class="bonusl">+ bonus ${durLabel(p.bonus)} masa aktif</div>` : ""}
      <div class="per">${p.days < 1 ? "Cocok untuk pemakaian singkat" : "Rp " + fmtRp(p.price / p.days) + " / hari"}</div>
      <ul><li>Semua mode: Fleksibel, Tercocok, Cari IP</li><li>Lokasi ikut IP target</li><li>Username &amp; password bebas pilih</li><li>1 akun untuk 1 HP</li></ul>
      <a class="btn" href="${buyHref(p.days)}">Beli ${esc(p.label)}</a>
    </article>`).join("");
  const feat = [
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>', "Tempel IP target", "Salin IP dari mana saja, tempel di aplikasi. Negara, provinsi, kota, ASN (provider internet), dan kode posnya langsung terbaca."],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>', "Sambung sesuai lokasi", "Aplikasi mencari proxy yang keluar di kota &amp; provider yang sama dengan IP target, lalu menyambung otomatis."],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>', "Cari IP", "Mode Smart mencari satu IP yang paling cocok: kota, provinsi, dan ASN sama, lalu dites hidup. Di Maksimal sekalian memburu oktet termirip."],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>', "Cek stok dulu", "Sebelum mencari, ketersediaan IP di lokasi target dicek dulu, jadi tidak buang waktu ke lokasi yang kosong."],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v16M8 20l-3-3M8 20l3-3M16 20V4M16 4l-3 3M16 4l3 3"/></svg>', "Pantau trafik", "Kecepatan unduh/unggah, total pemakaian, dan durasi sesi terlihat langsung di layar utama."],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>', "Akun aman", "Daftar &amp; masuk web 1 ketukan pakai Google, atau username + kode OTP email. Akun aplikasi terkunci ke 1 HP."],
  ].map(([i, t, d]) => `<div class="fc"><i>${i}</i><b>${t}</b><span>${d}</span></div>`).join("");
  return layout("Proxy Pidz - Proxy SOCKS5 ikut lokasi IP", `
  <header class="herow"><div class="hero">
    <div class="kick">Proxy residential untuk Android</div>
    <h1>Tempel IP target. <em>Proxy ikut kotanya.</em></h1>
    <p class="lead">Proxy Pidz membaca lokasi dari IP yang kamu tempel (kota, provinsi, provider), lalu menyambungkan HP-mu lewat proxy dari lokasi yang sama. Satu ketukan, tanpa atur manual.</p>
    <div class="row"><a class="btn" href="#paket">Beli sekarang</a>${user ? '<a class="btn o" href="/akun">Buka akun</a>' : '<a class="btn o" href="/masuk">Sudah punya akun</a>'}</div>
  </div><img class="heroimg" src="/logo.png" alt="Proxy Pidz"></header>

  <section id="fitur">
    <h2>Fitur</h2><p class="sub">Yang kamu dapat di aplikasi.</p>
    <div class="feat">${feat}</div>
  </section>

  <section id="mode">
    <h2>Mode di aplikasi</h2><p class="sub">Pilih sesuai kebutuhan. Semua mode termasuk di setiap paket.</p>
    <div class="modes">
      <div class="md"><div class="mh"><b>Fleksibel</b><span class="bdg on">disarankan</span></div><p>Paling cepat tersambung. Dicari berurutan: kota + provider sama → kota sama → provinsi sama → provider sama → negara. Berhenti di tingkat pertama yang ada stoknya, dan hasilnya selalu ditulis jujur (cocok atau tidak).</p></div>
      <div class="md"><div class="mh"><b>Tercocok</b></div><p>Hanya mau tersambung kalau kota atau provinsinya sama dengan target. Kalau tidak ada, aplikasi bilang tidak ada, bukan diam-diam pakai lokasi lain.</p></div>
      <div class="md"><div class="mh"><b>Cari IP: Smart</b><span class="bdg on">paling pintar</span></div><p>Mencari satu IP terbaik yang kota, provinsi, dan provider (ASN)-nya sama dengan target, sudah dites hidup. Di intensitas Maksimal, dia juga terus memburu angka IP (oktet) yang paling mirip &mdash; jadi dapat yang paling mirip sekaligus.</p></div>
      <div class="md"><div class="mh"><b>Cari IP: Akurat</b></div><p>Khusus IP yang lokasinya sering nyasar. Lokasi target &amp; tiap hasil dicek ke 3 database lalu diberi skor kecocokan, yang paling cocok ditaruh paling atas.</p></div>
      <div class="md"><div class="mh"><b>Cari IP: lainnya</b></div><p>Cari per kota, per provinsi, per ASN, per negara, atau atur sendiri. Cocok kalau kamu butuh daftar banyak pilihan.</p></div>
    </div>
  </section>

  <section id="demo">
    <h2>Lihat cara Cari IP bekerja</h2><p class="sub">Contoh ilustrasi tampilan di aplikasi. Hasil sebenarnya mengikuti stok IP yang sedang hidup.</p>
    <div class="cdemo">
      <div class="cd-top">
        <div class="cd-field"><span class="cd-dot"></span>114.10.83.226</div>
        <div class="cd-btn">Cari IP</div>
      </div>
      <div class="cd-meta">Medan, Sumatera Utara &middot; AS4761 &middot; <b>3 proxy cocok</b></div>
      <div class="cd-rows">
        <div class="cd-row best"><div class="cd-ip">114.10.<b>83</b>.224</div><div class="cd-oct"><i class="on"></i><i class="on"></i><i class="on"></i><i></i></div><div class="cd-tag">3/4 &middot; kota sama</div></div>
        <div class="cd-row"><div class="cd-ip">114.10.<b>83</b>.71</div><div class="cd-oct"><i class="on"></i><i class="on"></i><i class="on"></i><i></i></div><div class="cd-tag">3/4 &middot; kota sama</div></div>
        <div class="cd-row"><div class="cd-ip">114.10.71.20</div><div class="cd-oct"><i class="on"></i><i class="on"></i><i></i><i></i></div><div class="cd-tag">2/4 &middot; provinsi sama</div></div>
      </div>
    </div>
    <div class="cd-note"><b>Stok IP berubah tiap saat.</b> IP residential datang dan pergi, jadi sekali-sekali satu kali cari belum dapat yang pas &mdash; tinggal tekan Cari IP lagi beberapa saat kemudian. Yang ditampilkan selalu hasil yang sudah dicek, bukan IP yang sudah mati.</div>
  </section>

  <section id="paket">
    <h2>Harga</h2><p class="sub">Bayar sekali sesuai durasi, tanpa langganan otomatis. Username dan password aplikasi kamu tentukan sendiri saat beli.</p>
    ${msg}
    ${promoBanner(env)}
    <div class="plans">${planCards}</div>
  </section>

  <section id="cara">
    <h2>Cara beli</h2><p class="sub">${payOn(env) ? "Sekitar 2 menit, aktif otomatis setelah bayar." : "Sekitar 2 menit, lalu tinggal tunggu konfirmasi admin."}</p>
    <div class="steps">
      <div><b>Pilih paket</b><span>Tekan tombol beli pada paket yang kamu mau.</span></div>
      <div><b>Buat akun</b><span>Tekan "Daftar dengan Google" lalu buat username &amp; password untuk aplikasi. Bisa juga daftar pakai email + kode OTP.</span></div>
      <div><b>Bayar</b><span>${payOn(env) ? "Scan QRIS yang muncul (DANA, GoPay, OVO, ShopeePay, m-banking). Tidak perlu kirim bukti." : "Pesanan langsung dibuat. Bayar lewat WhatsApp admin sesuai nomor pesanan."}</span></div>
      <div><b>Unduh &amp; login</b><span>Setelah ${payOn(env) ? "lunas" : "dikonfirmasi"}, unduh aplikasi dari halaman akun lalu login pakai username &amp; password tadi.</span></div>
    </div>
    <div class="row" style="margin-top:18px">${user ? '<a class="btn" href="/akun#beli">Beli / perpanjang</a>' : '<a class="btn" href="/daftar">Beli sekarang</a><a class="btn o" href="/masuk">Sudah punya akun</a>'}</div>
  </section>

  <section id="pakai">
    <h2>Cara pakai aplikasi</h2><p class="sub">Setelah login di aplikasi.</p>
    <div class="steps">
      <div><b>Buka tab Target</b><span>Tekan Tempel untuk memasukkan IP target. Lokasinya langsung tampil.</span></div>
      <div><b>Pilih mode</b><span>Fleksibel untuk cepat tersambung, Tercocok kalau lokasi wajib sama.</span></div>
      <div><b>Sambungkan</b><span>Tekan Sambungkan. IP keluar dan lokasinya muncul di tab Koneksi.</span></div>
      <div><b>Kalau gagal</b><span>Tekan "Bersihkan sesi &amp; port", lalu sambung lagi. Atau pakai Cari IP mode Smart.</span></div>
    </div>
  </section>

  <section class="faq">
    <h2>Pertanyaan umum</h2>
    <details><summary>Boleh pakai username dengan spasi atau huruf besar?</summary><p>Boleh. Contoh "Budi Santoso". Saat login, huruf besar/kecil tidak dibedakan.</p></details>
    <details><summary>Satu akun bisa dipakai di berapa HP?</summary><p>Satu HP. Akun terikat ke perangkat pertama yang login. Ganti HP? Hubungi admin untuk reset.</p></details>
    <details><summary>Kenapa lokasinya kadang tidak sama persis?</summary><p>Stok IP tiap kota berbeda dan berubah setiap saat. Kalau kota target sedang kosong, mode Fleksibel turun ke provinsi atau provider yang sama dan menuliskannya dengan jelas di layar. Mode Tercocok tidak akan menyambung ke lokasi lain.</p></details>
    <details><summary>Apa yang dicatat?</summary><p>Hanya waktu koneksi dan lokasi/ASN yang diminta, dihapus otomatis setelah 30 hari. Situs yang kamu buka tidak dicatat.</p></details>
    <details><summary>Kenapa harus pakai email / Google?</summary><p>Supaya akunmu tidak bisa diambil orang lain. Paling praktis pakai tombol Google: tidak perlu kode OTP. Email juga dipakai untuk reset password.</p></details>
    <details><summary>Bagaimana cara klaim bonus?</summary><p>Kalau admin memberi bonus, kartu "Bonus untukmu" muncul di halaman akun web dan di aplikasi. Tekan Klaim, masa aktif langsung bertambah.</p></details>
  </section>
  <footer><span>Proxy Pidz</span><span>${esc(env.CONTACT_TEXT || (payOn(env) ? "Pembayaran QRIS otomatis." : "Pembayaran dikonfirmasi manual oleh admin."))}</span></footer>
  ${chatFab(user, user ? user.chatNew || 0 : 0)}`, nav);
}

function orderPage(env, o, note = "") {
  const num = String(env.WA_NUMBER || "").replace(/[^0-9]/g, "");
  const text = `Halo admin, saya mau bayar pesanan #${o.id}: username ${o.username}, paket ${o.label}, Rp ${fmtRp(o.price)}.`;
  const wa = num ? `<a class="btn" href="https://wa.me/${num}?text=${encodeURIComponent(text)}">Konfirmasi via WhatsApp</a>` : "";
  return layout("Pesanan dibuat - Proxy Pidz", `
  <nav class="nav"><a class="brand" href="/"><img class="pp" src="/logo.png" alt="">PROXY PIDZ</a><a class="l" href="/akun">Akun</a></nav>
  <section>
    <div class="kick">Pesanan #${o.id}</div>
    <h2 style="margin-top:8px">Tinggal bayar</h2>
    ${note ? bad(note) : ""}<div class="alert g">Pesanan untuk <b>${esc(o.username)}</b> tercatat. Masa aktif ditambahkan setelah pembayaran dikonfirmasi admin.</div>
    <div class="card">
      <table class="sum">
        <tr><td>Username</td><td>${esc(o.username)}</td></tr>
        <tr><td>Paket</td><td>${esc(o.label)}</td></tr>
        <tr><td>Total</td><td><b>Rp ${fmtRp(o.price)}</b></td></tr>
      </table>
      <p class="mut">${esc(env.PAY_TEXT || "Bayar lewat QRIS atau transfer sesuai arahan admin, lalu kirim bukti pembayaran beserta nomor pesanan.")}</p>
      <div class="row">${wa}<a class="btn o" href="/chat?pesan=${encodeURIComponent(text)}">Chat admin</a><a class="btn o" href="/akun">Kembali ke akun</a></div>
    </div>
  </section>`);
}

// ---------- halaman form ----------
function authShell(title, inner) {
  return layout(title + " - Proxy Pidz", `<div class="auth"><a class="auth-logo" href="/"><img class="pp big" src="/logo.png" alt="Proxy Pidz"></a>${inner}</div>`);
}
const authHead = (kick, h, sub) => `<div class="kick">${kick}</div><h1 class="ah">${h}</h1>${sub ? `<p class="asub">${sub}</p>` : ""}`;
const msgBox = (m) => (m ? `<div class="amsg">${m}</div>` : "");
function gBlock(env, label, note) {
  const g = gButton(env, label);
  return g ? `<div class="gbox">${g}${note ? `<p class="gnote">${note}</p>` : ""}</div><div class="or"><span>atau pakai username</span></div>` : "";
}
function planOpts(env, sel, withLater = true) {
  const plans = env ? getPlans(env) : [];
  if (!plans.length) return "";
  const selP = planNum(sel) || 0;
  return `${promoBanner(env)}<fieldset><legend>Paket</legend><div class="opts">${plans.map((p) => `<label class="opt"><input type="radio" name="plan" value="${p.days}"${p.days === selP ? " checked" : ""}><span><b>${esc(p.label)}</b><small>${optPrice(p)}</small></span></label>`).join("")}${withLater ? `<label class="opt"><input type="radio" name="plan" value=""${selP ? "" : " checked"}><span><b>Nanti saja</b><small>buat akun dulu</small></span></label>` : ""}</div></fieldset>
  <script>(function(){document.querySelectorAll('input[name=plan]').forEach(function(r){r.addEventListener('change',function(){try{document.cookie="gp="+(r.value||"")+";path=/;max-age="+(r.value?1800:0)+";samesite=lax"}catch(e){}})})})()</script>`;
}
const AGREE = `<label class="chk"><input type="checkbox" name="agree" value="1" required><span>Saya setuju aktivitas koneksi (waktu, lokasi yang dipilih) dicatat untuk keamanan dan dihapus setelah 30 hari, serta tidak memakai layanan ini untuk hal ilegal.</span></label>`;
function registerForm(msg = "", v = {}, env = null) {
  return authShell("Beli / daftar", `
  ${authHead("Daftar Proxy Pidz", "Buat akun dulu", "Cukup buat username &amp; password untuk login di aplikasi. Paket bisa dipilih nanti &mdash; tidak wajib sekarang.")}
  ${msgBox(msg)}
  <div class="card acard"><form method="post" action="/daftar">
    ${env ? gBlock(env, "signup_with", "Paling cepat, tanpa kode OTP. Setelah memilih akun Google, tinggal buat username &amp; password.") : ""}
    <label class="f">Username untuk aplikasi<input name="username" value="${esc(v.username || "")}" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_. \\-]+" placeholder="mis. Budi Santoso" autocomplete="username"><small class="hint">3-24 karakter: huruf, angka, spasi, _ . -</small></label>
    <label class="f">Password untuk aplikasi<input name="password" type="password" required minlength="8" autocomplete="new-password" placeholder="minimal 8 karakter"></label>
    <label class="f">Email (kode OTP dikirim ke sini)<input name="email" type="email" value="${esc(v.email || "")}" required autocomplete="email" placeholder="nama@gmail.com"></label>
    <label class="f">WhatsApp / Telegram (opsional)<input name="contact" value="${esc(v.contact || "")}" maxlength="40"></label>
    <label class="f">Kode referal (opsional)<input name="ref" value="${esc(v.ref || "")}" maxlength="10" placeholder="punya kode teman? isi di sini" style="text-transform:uppercase"><small class="hint">Pakai kode teman: kamu dapat bonus 1 jam gratis saat beli pertama, temanmu dapat 1 koin.</small></label>
    <details class="pkpick"${v.plan ? " open" : ""}><summary>Mau sekalian pilih paket sekarang? <span>(opsional)</span></summary>${planOpts(env, v.plan)}</details>${planCookieJs(v.plan)}
    ${AGREE}
    <button>Kirim kode OTP</button>
  </form></div>
  <p class="alinks">Sudah punya akun? <a href="/masuk">Masuk</a></p>`);
}
function loginForm(msg = "", v = {}, env = null) {
  return authShell("Masuk", `
  ${authHead("Akun web", "Masuk", "Untuk beli, perpanjang, klaim bonus, dan unduh aplikasi.")}
  ${msgBox(msg)}
  <div class="card acard">${planCookieJs(v.plan)}
    ${env ? gBlock(env, "signin_with", "") : ""}
    <form method="post" action="/masuk">
    <input type="hidden" name="plan" value="${esc(v.plan || "")}">
    <label class="f">Username<input name="username" value="${esc(v.username || "")}" required autocomplete="username"></label>
    <label class="f">Password<input name="password" type="password" required autocomplete="current-password"></label>
    <button>Lanjut (kirim kode OTP)</button>
  </form></div>
  <p class="alinks"><a href="/lupa">Lupa password?</a> &middot; Belum punya akun? <a href="/daftar">Daftar</a></p>`);
}
function googleSignupForm(env, o) {
  return authShell("Buat akun", `
  ${authHead("Daftar dengan Google", "Tinggal 1 langkah", `Masuk sebagai <b>${esc(o.email)}</b>. Buat username &amp; password untuk login di aplikasi. Tidak perlu kode OTP.`)}
  ${msgBox(o.msg)}
  <div class="card acard"><form method="post" action="/google/daftar">
    <input type="hidden" name="rid" value="${esc(o.rid)}"><input type="hidden" name="tok" value="${esc(o.tok)}">
    <label class="f">Username untuk aplikasi<input name="username" value="${esc(o.username || "")}" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_. \\-]+" autocomplete="username" autofocus><small class="hint">3-24 karakter: huruf, angka, spasi, _ . -</small></label>
    <label class="f">Password untuk aplikasi<input name="password" type="password" required minlength="8" autocomplete="new-password" placeholder="minimal 8 karakter"></label>
    <label class="f">Ulangi password<input name="password2" type="password" required minlength="8" autocomplete="new-password"></label>
    <label class="f">WhatsApp / Telegram (opsional)<input name="contact" value="${esc(o.contact || "")}" maxlength="40"></label>
    <label class="f">Kode referal (opsional)<input name="ref" value="${esc(o.ref || "")}" maxlength="10" placeholder="punya kode teman? isi di sini" style="text-transform:uppercase"><small class="hint">Bonus 1 jam gratis saat beli pertama; temanmu dapat 1 koin.</small></label>
    <details class="pkpick"${o.plan ? " open" : ""}><summary>Mau sekalian pilih paket sekarang? <span>(opsional)</span></summary>${planOpts(env, o.plan)}</details>
    ${AGREE}
    <button>Buat akun</button>
  </form></div>
  <details class="card acard more2"${o.open ? " open" : ""}><summary>Sudah punya akun? Tautkan Google ke akun itu</summary>
    ${msgBox(o.lmsg)}
    <form method="post" action="/google/tautkan">
      <input type="hidden" name="rid" value="${esc(o.rid)}"><input type="hidden" name="tok" value="${esc(o.tok)}">
      <label class="f">Username<input name="username" required autocomplete="username"></label>
      <label class="f">Password<input name="password" type="password" required autocomplete="current-password"></label>
      <button class="o2">Tautkan &amp; masuk</button>
    </form><p class="gnote">Cocok untuk akun yang dibuat admin. Setelah ditautkan, masuk web cukup pakai tombol Google.</p></details>`);
}
function otpForm(o) {
  const extra = o.reset ? `<label class="f">Password baru<input name="password" type="password" required minlength="8" autocomplete="new-password" placeholder="minimal 8 karakter"></label>` : "";
  return authShell("Verifikasi", `
  ${authHead("Verifikasi email", "Masukkan kode", `${o.reset ? "Kalau emailnya terdaftar, kode 6 digit sudah dikirim." : `Kode 6 digit dikirim ke <b>${esc(maskEmail(o.email))}</b>.`} Berlaku 10 menit. Cek juga folder spam.`)}
  ${msgBox(o.msg)}
  <div class="card acard"><form method="post" action="${o.reset ? "/lupa/reset" : "/otp"}">
    <input type="hidden" name="rid" value="${esc(o.rid)}"><input type="hidden" name="purpose" value="${esc(o.purpose || "")}">
    <label class="f">Kode OTP<input class="otp" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required autofocus></label>
    ${extra}
    <button>${o.reset ? "Ganti password" : "Verifikasi"}</button>
  </form></div>
  <p class="alinks"><a href="${o.reset ? "/lupa" : o.purpose === "register" ? "/daftar" : "/masuk"}">Kirim ulang / ulangi</a></p>`);
}
function forgotForm(msg = "") {
  return authShell("Lupa password", `
  ${authHead("Reset password", "Lupa password", "Kode OTP dikirim ke email akunmu.")}
  ${msgBox(msg)}
  <div class="card acard"><form method="post" action="/lupa">
    <label class="f">Email akun<input name="email" type="email" required autocomplete="email" placeholder="nama@gmail.com"></label>
    <button>Kirim kode OTP</button>
  </form></div>
  <p class="alinks"><a href="/masuk">Kembali masuk</a></p>`);
}
const bad = (t) => `<div class="alert">${esc(t)}</div>`;
const okMsg = (t) => `<div class="alert g">${esc(t)}</div>`;
const MAIL_ERR = "Pengiriman email gagal. Coba lagi sebentar lagi atau hubungi admin.";

// ---------- handler ----------
async function webRegisterStart(request, env) {
  const b = await readBody(request);
  const username = normUser(b.username);
  const password = String(b.password || "");
  const contact = String(b.contact || "").trim().slice(0, 40);
  const em = normEmail(b.email);
  const plan = planNum(b.plan) || 0;
  const keep = { username, email: String(b.email || ""), contact, plan, ref: String(b.ref || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) };
  const fail = (t, st = 400) => page(registerForm(bad(t), keep, env), st);
  if (!USER_RE.test(username)) return fail("Username tidak valid. Pakai 3-24 karakter: huruf, angka, spasi, _ . -");
  if (!em) return fail("Email tidak valid.");
  if (password.length < 8 || password.length > 100) return fail("Password minimal 8 karakter.");
  if (b.agree !== "1") return fail("Centang persetujuan dulu.");
  if (!(await rateHit(env, "reg:" + clientIp(request), 6, 3600 * 1000))) return fail("Terlalu banyak percobaan, coba lagi nanti.", 429);
  if (!(await rateHit(env, "regm:" + em.key, 3, 15 * 60 * 1000))) return fail("Kode untuk email ini sudah sering diminta. Tunggu beberapa menit.", 429);
  if (await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(username).first()) return fail("Username sudah dipakai.");
  if (await env.DB.prepare("SELECT user_id FROM emails WHERE ekey = ?").bind(em.key).first()) return fail("Email ini sudah terdaftar. Silakan masuk atau reset password.");
  const refU = keep.ref ? await userByRefCode(env, keep.ref) : null; // kode referal (opsional, diabaikan kalau tidak valid)
  const o = await otpCreate(env, "register", 0, { username, email: em.email, key: em.key, pass: await hashPassword(password), contact, plan, ref_by: refU ? refU.id : 0 });
  try { await sendOtp(env, em.email, o.code, "register"); } catch { return fail(MAIL_ERR, 502); }
  return page(otpForm({ rid: o.id, purpose: "register", email: em.email }));
}

async function webLoginStart(request, env) {
  const b = await readBody(request);
  const username = normUser(b.username);
  const password = String(b.password || "");
  const plan = planNum(b.plan) || "";
  const keep = { username, plan };
  const fail = (t, st = 401) => page(loginForm(bad(t), keep, env), st);
  if (!(await rateHit(env, "wl:" + clientIp(request), 15, 15 * 60 * 1000))) return fail("Terlalu banyak percobaan, coba lagi nanti.", 429);
  if (!(await rateHit(env, "wlu:" + username.toLowerCase(), 8, 15 * 60 * 1000))) return fail("Terlalu banyak percobaan untuk akun ini, coba lagi nanti.", 429);
  const u = await env.DB.prepare("SELECT * FROM users WHERE username = ? COLLATE NOCASE").bind(username).first();
  if (u && hashTooHeavy(env, u.pass)) return fail(RESET_MSG, 409);
  if (!u || !(await verifyPassword(password, u.pass))) return fail("Username atau password salah.");
  if (u.banned) return fail("Akun diblokir. Hubungi admin.", 403);
  await maybeRehash(env, u, password);
  const e = await env.DB.prepare("SELECT email FROM emails WHERE user_id = ?").bind(u.id).first();
  if (!e) return fail("Akun ini belum punya email terverifikasi. Hubungi admin untuk menautkan email.", 403);
  if (!(await rateHit(env, "wlm:" + u.id, 4, 15 * 60 * 1000))) return fail("Kode sudah sering diminta. Tunggu beberapa menit.", 429);
  const o = await otpCreate(env, "login", u.id, { plan });
  try { await sendOtp(env, e.email, o.code, "login"); } catch { return fail(MAIL_ERR, 502); }
  return page(otpForm({ rid: o.id, purpose: "login", email: e.email }));
}

async function webOtpVerify(request, env) {
  const b = await readBody(request);
  const purpose = b.purpose === "register" ? "register" : "login";
  const again = (t) => page(loginForm(bad(t), {}, env), 400);
  if (!(await rateHit(env, "otp:" + clientIp(request), 30, 15 * 60 * 1000))) return again("Terlalu banyak percobaan, coba lagi nanti.");
  const o = await otpCheck(env, b.rid, purpose, b.code);
  if (!o) return page(purpose === "register" ? registerForm(bad("Kode salah atau kedaluwarsa. Ulangi pendaftaran."), {}, env) : loginForm(bad("Kode salah atau kedaluwarsa. Ulangi masuk."), {}, env), 400);
  let d = {};
  try { d = JSON.parse(o.data || "{}"); } catch {}
  if (purpose === "register") {
    if (await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(d.username).first()) return page(registerForm(bad("Username sudah dipakai."), {}, env), 400);
    if (await env.DB.prepare("SELECT user_id FROM emails WHERE ekey = ?").bind(d.key).first()) return page(registerForm(bad("Email ini sudah terdaftar."), {}, env), 400);
    await env.DB.prepare("INSERT INTO users(username, pass, contact, created, ref_by, reg_ip) VALUES(?,?,?,?,?,?)").bind(d.username, d.pass, d.contact || "", Date.now(), Number(d.ref_by) || 0, clientIp(request)).run();
    const u = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(d.username).first();
    await env.DB.prepare("INSERT INTO emails(user_id, email, ekey) VALUES(?,?,?)").bind(u.id, d.email, d.key).run();
    await maybeBackup(env, false, 5 * 60 * 1000);
    const plan = getPlans(env).find((p) => p.days === planNum(d.plan));
    if (plan) {
      await env.DB.prepare("INSERT INTO orders(user_id, username, days, price, ts, status, bonus_ms) VALUES(?,?,?,?,?, 'pending', ?)").bind(u.id, d.username, plan.days, plan.price, Date.now(), plan.bonus || 0).run();
      return webSessionRedirect(env, u.id, await afterSignupOrder(env, u.id));
    }
    return webSessionRedirect(env, u.id, "/akun");
  }
  const to = d.plan ? "/akun?plan=" + planNum(d.plan) : "/akun";
  return webSessionRedirect(env, o.user_id, to);
}

async function webForgotStart(request, env) {
  const b = await readBody(request);
  const em = normEmail(b.email);
  if (!em) return page(forgotForm(bad("Email tidak valid.")), 400);
  if (!(await rateHit(env, "fg:" + clientIp(request), 6, 3600 * 1000))) return page(forgotForm(bad("Terlalu banyak percobaan, coba lagi nanti.")), 429);
  let rid = "0";
  const row = await env.DB.prepare("SELECT user_id, email FROM emails WHERE ekey = ?").bind(em.key).first();
  if (row && (await rateHit(env, "fgm:" + em.key, 3, 15 * 60 * 1000))) {
    const o = await otpCreate(env, "reset", row.user_id, {});
    try { await sendOtp(env, row.email, o.code, "reset"); rid = String(o.id); } catch { return page(forgotForm(bad(MAIL_ERR)), 502); }
  }
  return page(otpForm({ rid, purpose: "reset", reset: true }));
}
async function webResetDo(request, env) {
  const b = await readBody(request);
  const password = String(b.password || "");
  if (!(await rateHit(env, "otp:" + clientIp(request), 30, 15 * 60 * 1000))) return page(forgotForm(bad("Terlalu banyak percobaan, coba lagi nanti.")), 429);
  if (password.length < 8 || password.length > 100) return page(otpForm({ rid: b.rid, purpose: "reset", reset: true, msg: bad("Password minimal 8 karakter.") }), 400);
  const o = await otpCheck(env, b.rid, "reset", b.code);
  if (!o) return page(forgotForm(bad("Kode salah atau kedaluwarsa. Ulangi dari awal.")), 400);
  await env.DB.prepare("UPDATE users SET pass = ?, fails = 0, locked_until = 0 WHERE id = ?").bind(await hashPassword(password), o.user_id).run();
  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(o.user_id).run();
  await env.DB.prepare("DELETE FROM wsess WHERE user_id = ?").bind(o.user_id).run();
  return page(loginForm(okMsg("Password berhasil diganti. Silakan masuk."), {}, env));
}

async function webLogout(request, env) {
  const t = getCookie(request, "ws");
  if (t) await env.DB.prepare("DELETE FROM wsess WHERE hash = ?").bind(await sha256Hex("w:" + t)).run();
  return new Response(null, { status: 303, headers: { location: "/", "set-cookie": "ws=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax" } });
}

// ===================== Login Google (Google Identity Services) =====================
// Aktif kalau env GOOGLE_CLIENT_ID diisi (OAuth Client ID jenis "Web application").
// Token ID dari Google diverifikasi di server: tanda tangan RS256 (kunci publik Google), iss, aud, exp.
const googleClientId = (env) => String(env.GOOGLE_CLIENT_ID || "").split(",").map((x) => x.trim()).filter(Boolean)[0] || "";
let gKeys = { t: 0, keys: [] };
async function googleKeys(env, force = false) {
  if (!force && gKeys.keys.length && Date.now() - gKeys.t < 3600000) return gKeys.keys;
  const f = env.fetch || fetch;
  const r = await f("https://www.googleapis.com/oauth2/v3/certs");
  const j = await r.json();
  if (Array.isArray(j.keys) && j.keys.length) gKeys = { t: Date.now(), keys: j.keys };
  return gKeys.keys;
}
const b64uDec = (s) => unb64(String(s).replace(/-/g, "+").replace(/_/g, "/") + "===".slice((String(s).length + 3) % 4));
async function verifyGoogleIdToken(env, tok) {
  const parts = String(tok || "").split(".");
  if (parts.length !== 3) return null;
  let h, p;
  try { h = JSON.parse(new TextDecoder().decode(b64uDec(parts[0]))); p = JSON.parse(new TextDecoder().decode(b64uDec(parts[1]))); } catch { return null; }
  if (!h || h.alg !== "RS256" || !p) return null;
  let k = (await googleKeys(env)).find((x) => x.kid === h.kid);
  if (!k) k = (await googleKeys(env, true)).find((x) => x.kid === h.kid);
  if (!k) return null;
  const key = await crypto.subtle.importKey("jwk", { kty: "RSA", n: k.n, e: k.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const good = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64uDec(parts[2]), enc.encode(parts[0] + "." + parts[1]));
  if (!good) return null;
  const now = Date.now() / 1000;
  const auds = String(env.GOOGLE_CLIENT_ID || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (!["accounts.google.com", "https://accounts.google.com"].includes(p.iss)) return null;
  if (!auds.includes(p.aud)) return null;
  if (!(p.exp > now - 30)) return null;
  if (!p.sub || !p.email) return null;
  return p;
}
// Tombol Google. Saat ditekan, Google mengirim token ke /google (POST, dengan cookie anti-CSRF g_csrf_token).
function gButton(env, label = "continue_with") {
  const cid = googleClientId(env);
  if (!cid) return "";
  return `<div class="gwrap"><script src="https://accounts.google.com/gsi/client" async></script>
  <div id="g_id_onload" data-client_id="${esc(cid)}" data-login_uri="${esc((env._origin || "") + "/google")}" data-ux_mode="popup" data-auto_prompt="false" data-context="signin" data-itp_support="true"></div>
  <div class="g_id_signin" data-type="standard" data-shape="pill" data-theme="outline" data-text="${label}" data-size="large" data-logo_alignment="left" data-width="300" data-locale="id"></div></div>`;
}
const planCookieJs = (plan) => (planNum(plan) ? `<script>try{document.cookie="gp=${planNum(plan)};path=/;max-age=1800;samesite=lax"}catch(e){}</script>` : `<script>try{document.cookie="gp=;path=/;max-age=0"}catch(e){}</script>`);

async function gPendCreate(env, data) {
  const tok = randomToken(24), salt = randomToken(8);
  const hash = await sha256Hex(salt + ":" + tok);
  await env.DB.prepare("DELETE FROM otps WHERE expires < ?").bind(Date.now()).run();
  await env.DB.prepare("INSERT INTO otps(purpose, user_id, data, salt, hash, expires, tries) VALUES('gsign', 0, ?, ?, ?, ?, 0)")
    .bind(JSON.stringify(data), salt, hash, Date.now() + 30 * 60 * 1000).run();
  const r = await env.DB.prepare("SELECT id FROM otps WHERE salt = ? AND hash = ?").bind(salt, hash).first();
  return { rid: r.id, tok };
}
async function gPendGet(env, rid, tok) {
  const o = await env.DB.prepare("SELECT * FROM otps WHERE id = ? AND purpose = 'gsign'").bind(parseInt(rid, 10) || 0).first();
  if (!o || o.expires < Date.now()) return null;
  if (!safeEq(await sha256Hex(o.salt + ":" + String(tok || "")), o.hash)) return null;
  let d = {};
  try { d = JSON.parse(o.data || "{}"); } catch {}
  return { id: o.id, d };
}
const gotoAkun = (q) => new Response(null, { status: 303, headers: { location: "/akun" + (q || "") } });
function suggestUser(p) {
  const raw = String(p.name || p.given_name || String(p.email || "").split("@")[0] || "").normalize("NFKD").replace(/[^A-Za-z0-9_. -]/g, "").replace(/\s+/g, " ").trim();
  return raw.slice(0, 24).trim();
}

async function webGoogle(request, env) {
  const b = await readBody(request);
  const back = (t, st = 400) => page(loginForm(bad(t), {}, env), st);
  if (!googleClientId(env)) return back("Masuk dengan Google belum diaktifkan.", 503);
  const ck = getCookie(request, "g_csrf_token");
  if (!ck || !b.g_csrf_token || !safeEq(decodeURIComponent(ck), String(b.g_csrf_token))) return back("Sesi Google tidak valid. Muat ulang halaman lalu coba lagi.");
  if (!(await rateHit(env, "gl:" + clientIp(request), 20, 15 * 60 * 1000))) return back("Terlalu banyak percobaan, coba lagi nanti.", 429);
  let p = null;
  try { p = await verifyGoogleIdToken(env, b.credential); } catch {}
  if (!p) return back("Login Google gagal diverifikasi. Coba lagi.");
  const plan = planNum(getCookie(request, "gp")) || 0;
  const dest = plan ? "/akun?plan=" + plan + "#beli" : "/akun";
  const em = normEmail(p.email);
  // Google hanya dianggap pemilik pasti email @gmail.com atau email Workspace (hd) yang terverifikasi
  const sure = !!em && (/@gmail\.com$/i.test(p.email) || ((p.email_verified === true || p.email_verified === "true") && !!p.hd));
  let linked = await env.DB.prepare("SELECT user_id FROM gauth WHERE sub = ?").bind(p.sub).first();
  if (linked && !(await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(linked.user_id).first())) {
    await env.DB.prepare("DELETE FROM gauth WHERE sub = ?").bind(p.sub).run();
    linked = null;
  }
  // sedang masuk di web: tombol Google di halaman akun = tautkan Google ke akun ini
  const cur = await webUser(request, env);
  if (cur) {
    if (linked && linked.user_id !== cur.id) return gotoAkun("?g=lain");
    if (!linked) await gLink(env, cur.id, p, em);
    return gotoAkun("?g=ok");
  }
  let uid = linked ? linked.user_id : 0;
  if (!uid && sure) {
    const row = await env.DB.prepare("SELECT user_id FROM emails WHERE ekey = ?").bind(em.key).first();
    if (row) { uid = row.user_id; await gLink(env, uid, p, em); }
  }
  if (uid) {
    const u = await env.DB.prepare("SELECT banned FROM users WHERE id = ?").bind(uid).first();
    if (!u) return back("Akun tidak ditemukan.");
    if (u.banned) return back("Akun diblokir. Hubungi admin.", 403);
    return webSessionRedirect(env, uid, dest);
  }
  // belum punya akun: tinggal isi username + password (tanpa kode OTP)
  const email = em ? em.email : String(p.email).toLowerCase();
  const pend = await gPendCreate(env, { sub: p.sub, email, key: em ? em.key : "", sure, name: suggestUser(p) });
  return page(googleSignupForm(env, { ...pend, email, username: suggestUser(p), plan }));
}
async function gLink(env, uid, p, em) {
  await env.DB.prepare("DELETE FROM gauth WHERE user_id = ?").bind(uid).run();
  await env.DB.prepare("INSERT OR REPLACE INTO gauth(sub, user_id, email, ts) VALUES(?,?,?,?)").bind(p.sub, uid, String(p.email || "").toLowerCase(), Date.now()).run();
  if (em && em.key) {
    const mine = await env.DB.prepare("SELECT email FROM emails WHERE user_id = ?").bind(uid).first();
    const used = await env.DB.prepare("SELECT user_id FROM emails WHERE ekey = ?").bind(em.key).first();
    if (!mine && !used) { try { await env.DB.prepare("INSERT INTO emails(user_id, email, ekey) VALUES(?,?,?)").bind(uid, em.email, em.key).run(); } catch {} }
  }
}
async function webGoogleSignup(request, env) {
  const b = await readBody(request);
  const g = await gPendGet(env, b.rid, b.tok);
  if (!g) return page(loginForm(bad("Sesi daftar Google sudah habis. Tekan tombol Google lagi."), {}, env), 400);
  const d = g.d;
  const username = normUser(b.username);
  const password = String(b.password || "");
  const contact = String(b.contact || "").trim().slice(0, 40);
  const plan = planNum(b.plan) || 0;
  const fail = (t, st = 400) => page(googleSignupForm(env, { rid: b.rid, tok: b.tok, email: d.email, username, contact, plan, ref: String(b.ref || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10), msg: bad(t) }), st);
  if (!USER_RE.test(username)) return fail("Username tidak valid. Pakai 3-24 karakter: huruf, angka, spasi, _ . -");
  if (password.length < 8 || password.length > 100) return fail("Password minimal 8 karakter.");
  if (password !== String(b.password2 || "")) return fail("Ulangi password tidak sama.");
  if (b.agree !== "1") return fail("Centang persetujuan dulu.");
  if (!(await rateHit(env, "reg:" + clientIp(request), 10, 3600 * 1000))) return fail("Terlalu banyak percobaan, coba lagi nanti.", 429);
  if (await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(username).first()) return fail("Username sudah dipakai, coba yang lain.");
  const linked = await env.DB.prepare("SELECT user_id FROM gauth WHERE sub = ?").bind(d.sub).first();
  if (linked) { await env.DB.prepare("DELETE FROM otps WHERE id = ?").bind(g.id).run(); return webSessionRedirect(env, linked.user_id, "/akun"); }
  if (d.key && (await env.DB.prepare("SELECT user_id FROM emails WHERE ekey = ?").bind(d.key).first())) return fail("Email Google ini sudah dipakai akun lain. Pakai bagian \"Sudah punya akun\" di bawah untuk menautkannya.");
  const refU = b.ref ? await userByRefCode(env, b.ref) : null;
  await env.DB.prepare("INSERT INTO users(username, pass, contact, created, ref_by, reg_ip) VALUES(?,?,?,?,?,?)").bind(username, await hashPassword(password), contact, Date.now(), refU ? refU.id : 0, clientIp(request)).run();
  const u = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
  await gLink(env, u.id, { sub: d.sub, email: d.email }, d.key ? { email: d.email, key: d.key } : null);
  await env.DB.prepare("DELETE FROM otps WHERE id = ?").bind(g.id).run();
  await maybeBackup(env, false, 5 * 60 * 1000);
  const pl = getPlans(env).find((x) => x.days === plan);
  if (pl) {
    await env.DB.prepare("INSERT INTO orders(user_id, username, days, price, ts, status, bonus_ms) VALUES(?,?,?,?,?, 'pending', ?)").bind(u.id, username, pl.days, pl.price, Date.now(), pl.bonus || 0).run();
    return webSessionRedirect(env, u.id, await afterSignupOrder(env, u.id));
  }
  return webSessionRedirect(env, u.id, "/akun?g=baru");
}
// akun lama (mis. dibuat admin tanpa email): tautkan ke Google pakai username + password
async function webGoogleLink(request, env) {
  const b = await readBody(request);
  const g = await gPendGet(env, b.rid, b.tok);
  if (!g) return page(loginForm(bad("Sesi Google sudah habis. Tekan tombol Google lagi."), {}, env), 400);
  const d = g.d;
  const username = normUser(b.username);
  const fail = (t, st = 401) => page(googleSignupForm(env, { rid: b.rid, tok: b.tok, email: d.email, username: d.name, lmsg: bad(t), open: 1 }), st);
  if (!(await rateHit(env, "wl:" + clientIp(request), 15, 15 * 60 * 1000))) return fail("Terlalu banyak percobaan, coba lagi nanti.", 429);
  if (!(await rateHit(env, "wlu:" + username.toLowerCase(), 8, 15 * 60 * 1000))) return fail("Terlalu banyak percobaan untuk akun ini, coba lagi nanti.", 429);
  const u = await env.DB.prepare("SELECT * FROM users WHERE username = ? COLLATE NOCASE").bind(username).first();
  if (u && hashTooHeavy(env, u.pass)) return fail(RESET_MSG, 409);
  if (!u || !(await verifyPassword(String(b.password || ""), u.pass))) return fail("Username atau password salah.");
  if (u.banned) return fail("Akun diblokir. Hubungi admin.", 403);
  const other = await env.DB.prepare("SELECT user_id FROM gauth WHERE sub = ?").bind(d.sub).first();
  if (other && other.user_id !== u.id) return fail("Akun Google ini sudah tertaut ke akun lain.", 400);
  await gLink(env, u.id, { sub: d.sub, email: d.email }, d.key ? { email: d.email, key: d.key } : null);
  await env.DB.prepare("DELETE FROM otps WHERE id = ?").bind(g.id).run();
  return webSessionRedirect(env, u.id, "/akun?g=ok");
}
async function webGoogleUnlink(request, env, u) {
  await env.DB.prepare("DELETE FROM gauth WHERE user_id = ?").bind(u.id).run();
  return gotoAkun("?g=lepas");
}

// ===================== APK disimpan di database (unggah dari web admin, unduh per potongan) =====================
// Batas Vercel 4,5 MB per permintaan: APK dipotong 1 MB, diunggah satu-satu, dan app mengunduh per potongan.
const APK_PKG = "com.proxyapp";
const APK_PART = 1024 * 1024;
async function apkMeta(env) {
  try { const m = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_apk'").first())?.v || "null"); return m && m.id ? m : null; } catch { return null; }
}
const b64ToBytes = (s) => unb64(String(s || ""));
async function adminApkStart(env, b) {
  const code = parseInt(b.code, 10) || 0, parts = parseInt(b.parts, 10) || 0, size = parseInt(b.size, 10) || 0;
  if (String(b.pkg || "") !== APK_PKG) return { error: "APK ini bukan aplikasi Proxy Pidz (nama paket " + String(b.pkg || "?").slice(0, 60) + ")." };
  if (!code) return { error: "Kode versi di APK tidak terbaca." };
  if (size < 500000 || size > 150 * 1024 * 1024 || parts !== Math.ceil(size / APK_PART)) return { error: "Ukuran file tidak wajar." };
  if (!/^[0-9a-f]{64}$/.test(String(b.sha || ""))) return { error: "Sidik file tidak valid." };
  const curCode = parseInt((await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_code'").first())?.v || "0", 10) || 0;
  if (code <= curCode) return { error: "Kode versi APK (" + code + ") harus lebih besar dari versi aktif (" + curCode + ")." };
  const cur = await apkMeta(env);
  const id = randomToken(12).replace(/[^A-Za-z0-9]/g, "").slice(0, 16) || String(Date.now());
  // sisa unggahan lama yang tidak jadi dipakai dibuang (APK yang sedang aktif tetap)
  await env.DB.prepare("DELETE FROM apk_parts WHERE id <> ?").bind(cur ? cur.id : "").run();
  await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_apk_up', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v")
    .bind(JSON.stringify({ id, code, name: String(b.name || "").slice(0, 40), size, parts, sha: b.sha, ts: Date.now() })).run();
  return { ok: true, id, part: APK_PART };
}
async function adminApkPart(env, b) {
  let up = null;
  try { up = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_apk_up'").first())?.v || "null"); } catch {}
  const n = parseInt(b.n, 10);
  if (!up || up.id !== b.id || !(n >= 0 && n < up.parts)) return { error: "Sesi unggah tidak valid. Pilih file lagi." };
  const bytes = b64ToBytes(b.data);
  const want = n === up.parts - 1 ? up.size - n * APK_PART : APK_PART;
  if (bytes.length !== want) return { error: "Potongan " + (n + 1) + " rusak, coba lagi." };
  await env.DB.prepare("INSERT OR REPLACE INTO apk_parts(id, n, data) VALUES(?,?,?)").bind(up.id, n, String(b.data)).run();
  return { ok: true };
}
async function adminApkFinish(env, b, origin) {
  let up = null;
  try { up = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_apk_up'").first())?.v || "null"); } catch {}
  if (!up || up.id !== b.id) return { error: "Sesi unggah tidak valid. Pilih file lagi." };
  const rows = (await env.DB.prepare("SELECT n, data FROM apk_parts WHERE id = ? ORDER BY n").bind(up.id).all()).results || [];
  if (rows.length !== up.parts) return { error: "Unggahan belum lengkap (" + rows.length + "/" + up.parts + "). Ulangi." };
  const all = new Uint8Array(up.size);
  let off = 0;
  for (const r of rows) { const x = b64ToBytes(r.data); all.set(x, off); off += x.length; }
  if (off !== up.size || all[0] !== 0x50 || all[1] !== 0x4b) return { error: "File hasil unggah rusak. Ulangi." };
  const sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", all))].map((x) => x.toString(16).padStart(2, "0")).join("");
  if (sha !== up.sha) return { error: "File hasil unggah tidak sama dengan file asli. Ulangi." };
  const fname = "ProxyPidz-" + (up.name || up.code).replace(/[^0-9A-Za-z._-]/g, "") + ".apk";
  const url = origin + "/apk/" + up.id + "/" + fname;
  const meta = { id: up.id, code: up.code, name: up.name, size: up.size, parts: up.parts, sha, url, ts: Date.now() };
  const set = async (k, v) => { await env.DB.prepare("INSERT INTO kv(k, v) VALUES(?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, v).run(); };
  await set("app_apk", JSON.stringify(meta));
  await set("app_code", String(up.code));
  await set("app_name", up.name);
  await set("app_notes", String(b.notes || "").slice(0, 400));
  await set("app_url", url);
  await set("app_url_chk", JSON.stringify({ ok: true, msg: "APK diunggah langsung ke web (" + (up.size / 1048576).toFixed(1) + " MB), sidik file cocok.", t: Date.now() }));
  await env.DB.prepare("DELETE FROM kv WHERE k = 'app_apk_up'").run();
  await env.DB.prepare("DELETE FROM apk_parts WHERE id <> ?").bind(up.id).run();
  return { ok: true, msg: "Update v" + (up.name || up.code) + " (kode " + up.code + ") aktif. App pembeli akan menampilkan Update tersedia." };
}
// GET /apk/<id>/part/<n>  (app 7.63+)   GET /apk/<id>/<nama>.apk  (browser / app lama)
async function apkDownload(env, p) {
  const m = /^\/apk\/([A-Za-z0-9]+)\/(?:part\/(\d+)|[^/]+\.apk)$/.exec(p);
  const meta = await apkMeta(env);
  if (!m || !meta || meta.id !== m[1]) return new Response("APK tidak ditemukan (mungkin sudah diganti versi baru).", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const cache = "public, max-age=86400, s-maxage=31536000, immutable";
  if (m[2] !== undefined) {
    const n = parseInt(m[2], 10);
    const r = await env.DB.prepare("SELECT data FROM apk_parts WHERE id = ? AND n = ?").bind(meta.id, n).first();
    if (!r) return new Response("Potongan tidak ada", { status: 404 });
    return new Response(b64ToBytes(r.data), { headers: { "content-type": "application/octet-stream", "cache-control": cache } });
  }
  let i = 0;
  const stream = new ReadableStream({
    async pull(ctrl) {
      if (i >= meta.parts) { ctrl.close(); return; }
      const r = await env.DB.prepare("SELECT data FROM apk_parts WHERE id = ? AND n = ?").bind(meta.id, i).first();
      if (!r) { ctrl.error(new Error("potongan hilang")); return; }
      ctrl.enqueue(b64ToBytes(r.data));
      i++;
    },
  });
  return new Response(stream, { headers: { "content-type": "application/vnd.android.package-archive", "content-length": String(meta.size), "content-disposition": 'attachment; filename="' + m[0].split("/").pop() + '"', "cache-control": cache } });
}

// ===================== cek link update APK (sama dengan cara app mengunduh) =====================
function apkDirectUrl(raw) {
  const u = String(raw || "").trim(), low = u.toLowerCase();
  if (/(drive|docs)\.google\.com|drive\.usercontent\.google\.com/.test(low)) {
    const m = /\/file\/d\/([A-Za-z0-9_-]{10,})/.exec(u) || /[?&]id=([A-Za-z0-9_-]{10,})/.exec(u);
    return m ? `https://drive.usercontent.google.com/download?id=${m[1]}&export=download&confirm=t` : u;
  }
  if (low.includes("dropbox.com")) return /[?&]dl=0/.test(u) ? u.replace(/([?&])dl=0/, "$1dl=1") : /dl=1|raw=1/.test(u) ? u : u + (u.includes("?") ? "&" : "?") + "dl=1";
  if (low.includes("github.com/") && low.includes("/blob/")) return u.replace("/blob/", "/raw/");
  return u;
}
function apkLinkFromHtml(pageUrl, html) {
  let m = /data-scrambled-url=["']([A-Za-z0-9+/=]+)["']/.exec(html);
  if (m) { try { const d = atob(m[1]); if (d.startsWith("http")) return d; } catch {} }
  m = /href="(https?:\/\/download[0-9]*\.mediafire\.com\/[^"]+)"/.exec(html);
  if (m) return m[1].replace(/&amp;/g, "&");
  m = /id="downloadButton"[^>]*href="([^"]+)"/.exec(html);
  if (m && m[1].startsWith("http")) return m[1].replace(/&amp;/g, "&");
  if (pageUrl.includes("google.com")) {
    const id = /name="id" value="([^"]+)"/.exec(html);
    if (id) { const uu = /name="uuid" value="([^"]+)"/.exec(html); return `https://drive.usercontent.google.com/download?id=${id[1]}&export=download&confirm=t` + (uu ? "&uuid=" + uu[1] : ""); }
  }
  m = /href="([^"]+\.apk(\?[^"]*)?)"/i.exec(html);
  if (m) { try { return new URL(m[1].replace(/&amp;/g, "&"), pageUrl).toString(); } catch {} }
  return null;
}
async function checkApkLink(env, raw) {
  const f = env.fetch || fetch;
  if (!/^https:\/\//i.test(String(raw || ""))) return { ok: false, msg: "Link harus diawali https://" };
  let url = apkDirectUrl(raw);
  try {
    for (let hop = 0; hop < 4; hop++) {
      const r = await f(url, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36", accept: "*/*" } });
      if (r.status >= 400) return { ok: false, msg: `Link tidak bisa dibuka (HTTP ${r.status}): file dihapus, link salah, atau tidak dibagikan publik.` };
      const ct = (r.headers.get("content-type") || "").toLowerCase();
      if (ct.includes("text/html")) {
        const html = (await r.text()).slice(0, 600000);
        const next = apkLinkFromHtml(r.url || url, html);
        if (!next) return { ok: false, msg: "Link ini halaman web dan file APK-nya tidak ditemukan. Pakai link file MediaFire / Google Drive (akses: siapa saja yang punya link) atau link .apk langsung." };
        url = next;
        continue;
      }
      const size = parseInt(r.headers.get("content-length") || "0", 10) || 0;
      let head = new Uint8Array(0);
      try { const rd = r.body.getReader(); const c = await rd.read(); head = c.value || head; try { await rd.cancel(); } catch {} } catch {}
      if (!(head[0] === 0x50 && head[1] === 0x4b)) return { ok: false, msg: "File di link ini bukan APK." };
      if (size && size < 500000) return { ok: false, msg: "File di link terlalu kecil untuk APK Proxy Pidz." };
      return { ok: true, msg: "Link APK valid" + (size ? " (" + (size / 1048576).toFixed(1) + " MB)" : "") + ". App 7.62 ke atas mengunduh & memasang langsung dari dalam app." };
    }
    return { ok: false, msg: "Link berputar-putar ke halaman lain, file APK tidak ketemu." };
  } catch (e) {
    return { ok: null, msg: "Link tidak bisa dicek dari server (" + String(e && e.message || e).slice(0, 80) + "). App tetap akan mencoba mengunduhnya." };
  }
}

// ===================== Bonus dari admin =====================
const DAY_MS = 86400000;
function durLabel(ms) {
  const h = Math.round((Number(ms) || 0) / 3600000);
  const d = Math.floor(h / 24), r = h % 24;
  return [d ? d + " hari" : "", r ? r + " jam" : ""].filter(Boolean).join(" ") || "0 jam";
}
function wibDayStart(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ""));
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) - 7 * 3600000 : null;
}
// user yang membeli / ditambah VIP oleh admin pada rentang waktu [a, b)
async function buyersBetween(env, a, b) {
  const ids = new Set();
  for (const r of ((await env.DB.prepare("SELECT DISTINCT user_id FROM vip_log WHERE src IN ('order', 'admin') AND ts >= ? AND ts < ?").bind(a, b).all()).results || [])) ids.add(r.user_id);
  for (const r of ((await env.DB.prepare("SELECT DISTINCT user_id FROM orders WHERE status = 'paid' AND (CASE WHEN paid_ts > 0 THEN paid_ts ELSE ts END) >= ? AND (CASE WHEN paid_ts > 0 THEN paid_ts ELSE ts END) < ?").bind(a, b).all()).results || [])) ids.add(r.user_id);
  return ids;
}
const SEG_LABEL = { users: "User pilihan", today: "Beli hari ini", yday: "Beli kemarin", range: "Beli pada tanggal", vip: "Semua VIP aktif", all: "Semua user" };
async function bonusTargets(env, b) {
  const seg = SEG_LABEL[b.seg] ? b.seg : "users";
  const now = Date.now();
  const today = wibDayStart(dayKey(now));
  let ids = new Set(), desc = SEG_LABEL[seg];
  if (seg === "users") {
    for (const x of [].concat(b.uid_list || [], String(b.uids || "").split(","))) { const n = parseInt(x, 10); if (n > 0) ids.add(n); }
    const names = String(b.unames || "").split(/[\n,;]+/).map(normUser).filter(Boolean).slice(0, 500);
    for (const nm of names) { const r = await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(nm).first(); if (r) ids.add(r.id); }
  } else if (seg === "today") { ids = await buyersBetween(env, today, today + DAY_MS); desc += " (" + dayKey(now) + ")"; }
  else if (seg === "yday") { ids = await buyersBetween(env, today - DAY_MS, today); desc += " (" + dayKey(now - DAY_MS) + ")"; }
  else if (seg === "range") {
    const post = b.dfrom !== undefined;
    const from = post ? b.dfrom : b.from, to = (post ? b.dto : b.to) || from;
    const a = wibDayStart(from), z = wibDayStart(to);
    if (a === null || z === null) return { ids: [], desc };
    ids = await buyersBetween(env, Math.min(a, z), Math.max(a, z) + DAY_MS);
    desc += " " + (to !== from ? from + " s/d " + to : from);
  } else {
    const rows = (await env.DB.prepare(seg === "vip" ? "SELECT id FROM users WHERE vip_until > ?" : "SELECT id FROM users WHERE ? > 0").bind(now).all()).results || [];
    for (const r of rows) ids.add(r.id);
  }
  if (!ids.size) return { ids: [], desc };
  const ok = new Set(((await env.DB.prepare("SELECT id FROM users WHERE banned = 0").all()).results || []).map((r) => r.id));
  return { ids: [...ids].filter((x) => ok.has(x)), desc };
}
async function bonusCreate(env, b) {
  const ms = Math.max(0, Math.min(3650, parseInt(b.days, 10) || 0)) * DAY_MS + Math.max(0, Math.min(87600, parseInt(b.hours, 10) || 0)) * 3600000;
  if (!ms) return "Isi jumlah bonus (hari atau jam).";
  const t = await bonusTargets(env, b);
  if (!t.ids.length) return "Tidak ada penerima untuk pilihan itu. Bonus tidak dibuat.";
  const win = Math.max(0, Math.min(365, parseInt(b.window ?? "3", 10) || 0));
  const now = Date.now();
  const title = String(b.title || "").replace(/\s+/g, " ").trim().slice(0, 80) || "Bonus dari admin";
  const row = await env.DB.prepare("INSERT INTO bonus(title, ms, created, until, target, n, active) VALUES(?,?,?,?,?,?,1) RETURNING id")
    .bind(title, ms, now, win ? now + win * DAY_MS : 0, t.desc.slice(0, 120), t.ids.length).first();
  const bid = row.id;
  for (let i = 0; i < t.ids.length; i += 200) {
    const part = t.ids.slice(i, i + 200);
    await env.DB.prepare("INSERT OR IGNORE INTO bonus_user(bonus_id, user_id) VALUES " + part.map(() => "(?, ?)").join(",")).bind(...part.flatMap((u) => [bid, u])).run();
  }
  return "Bonus \"" + title + "\" (" + durLabel(ms) + ") dibuat untuk " + t.ids.length + " user.";
}
async function bonusPending(env, uid) {
  try {
    return ((await env.DB.prepare("SELECT b.id, b.title, b.ms, b.until FROM bonus_user x JOIN bonus b ON b.id = x.bonus_id WHERE x.user_id = ? AND x.claimed = 0 AND b.active = 1 AND (b.until = 0 OR b.until > ?) ORDER BY b.id DESC LIMIT 10").bind(uid, Date.now()).all()).results || []);
  } catch { return []; }
}
async function bonusClaim(env, uid, bid) {
  const now = Date.now();
  const b = (await bonusPending(env, uid)).find((x) => x.id === (parseInt(bid, 10) || 0));
  if (!b) return { error: "Bonus tidak ada, sudah diklaim, atau sudah lewat batas waktunya." };
  const r = await env.DB.prepare("UPDATE bonus_user SET claimed = ? WHERE bonus_id = ? AND user_id = ? AND claimed = 0 RETURNING user_id").bind(now, b.id, uid).first();
  if (!r) return { error: "Bonus ini sudah diklaim." };
  const u = await env.DB.prepare("SELECT vip_until FROM users WHERE id = ?").bind(uid).first();
  const next = Math.max(Number(u?.vip_until) || 0, now) + b.ms;
  await env.DB.prepare("UPDATE users SET vip_until = ? WHERE id = ?").bind(next, uid).run();
  await vipLog(env, uid, now, b.ms, "bonus");
  authCache.clear();
  return { ok: true, title: b.title, ms: b.ms, added: durLabel(b.ms), vip_until: next };
}
const bonusJson = (list) => list.map((x) => ({ id: x.id, title: x.title, ms: x.ms, label: durLabel(x.ms), until: x.until }));
async function apiBonusClaim(request, env) {
  const u = await authUser(request, env);
  if (!u) return authFail(request, env);
  const b = await readBody(request);
  const r = await bonusClaim(env, u.id, b.id);
  return json(r.error ? r : { ...r, bonus: bonusJson(await bonusPending(env, u.id)) }, r.error ? 400 : 200);
}

// ---------- halaman akun ----------
// link APK terbaru: yang diisi admin (Pengaturan > Update aplikasi) diutamakan, variabel APK_URL hanya cadangan
async function apkUrl(env) {
  const v = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_url'").first())?.v || "";
  return /^https:\/\//i.test(v) ? v : (env.APK_URL || "");
}
const SUB_MAX = 20; // maksimal akun tambahan per pembeli
// Pesan bantuan untuk pembayaran yang macet: dikirim ke chat admin / WhatsApp admin dengan isi sudah terisi.
function payHelpText(o, label) {
  return `Halo admin, pembayaran pesanan #${o.id} (${label}, akun ${o.username}, Rp ${fmtRp(o.pay_total && o.pay_exp > Date.now() ? o.pay_total : o.price)}) macet / belum masuk. Mohon dicek.`;
}
function payHelpLinks(env, text, cls = "btn s2 o") {
  const num = String(env.WA_NUMBER || "").replace(/[^0-9]/g, "");
  return `<a class="${cls}" href="/chat?pesan=${encodeURIComponent(text)}">Chat admin</a>${num ? `<a class="${cls} wa" href="https://wa.me/${num}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp admin</a>` : ""}`;
}
const leftLabel = (until, now) => (until > now ? (until - now < DAY_MS ? Math.max(1, Math.ceil((until - now) / 3600000)) + " jam" : Math.ceil((until - now) / DAY_MS) + " hari") : "-");

async function webAccount(request, env, u, msg = "", selDays = 0, keep = {}) {
  const apkLink = await apkUrl(env);
  const apkName = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_name'").first())?.v || "";
  const plans = getPlans(env);
  const sel = plans.find((p) => p.days === selDays) || plans.find((p) => p.days === 7) || plans[0];
  const e = await env.DB.prepare("SELECT email FROM emails WHERE user_id = ?").bind(u.id).first();
  let gl = null;
  try { gl = await env.DB.prepare("SELECT email FROM gauth WHERE user_id = ?").bind(u.id).first(); } catch {}
  const bonus = await bonusPending(env, u.id);
  const orders = (await env.DB.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 30").bind(u.id).all()).results || [];
  let subs = [];
  try { subs = (await env.DB.prepare("SELECT id, username, vip_until, banned FROM users WHERE owner_id = ? ORDER BY id").bind(u.id).all()).results || []; } catch {}
  const now = Date.now();
  const refCode = await ensureRefCode(env, u);
  const refLink = new URL(request.url).origin + "/daftar?ref=" + refCode;
  const coins = Math.max(0, Number(u.coins) || 0);
  // teks ajakan siap tempel (dikirim bareng link saat "Bagikan")
  const refMsg = `PROXY RESIDENTIAL - OPEN 24 JAM\nIP asli penduduk, anti blokir, bisa pilih lokasi, koneksi stabil. Harga murah, masa aktif jalan otomatis begitu pembayaran masuk.\n\nDaftar pakai kode referal aku ${refCode} - langsung dapat BONUS 1 JAM GRATIS di pembelian pertama.\n${refLink}`;
  // riwayat ajakan: siapa saja yang daftar/beli pakai kode ini
  let invited = [];
  try { invited = (await env.DB.prepare("SELECT username, created, ref_done, ref_pending, vip_until FROM users WHERE ref_by = ? ORDER BY id DESC LIMIT 50").bind(u.id).all()).results || []; } catch {}
  const invCount = invited.length;
  const invBought = invited.filter((x) => x.ref_done || x.ref_pending || x.vip_until > 0).length;
  const on = u.vip_until > now;
  const leftTxt = leftLabel(u.vip_until, now);
  const bought = u.vip_until > 0 || orders.some((o) => o.status === "paid");
  const pend = orders.filter((o) => o.status === "pending");
  const label0 = (d) => (plans.find((p) => p.days === d) || { label: planLabel(d) }).label;
  const label = (d, o) => label0(d) + (o && o.bonus_ms > 0 ? " + " + bonusTxt(o.bonus_ms) : "");
  const forTxt = (o) => (o.for_uid ? `untuk akun <b>${esc(o.username)}</b>` : "untuk akun ini");

  // pesanan yang menunggu bayar: paling atas, lengkap dengan tombol bayar + bantuan kalau macet
  const pendCards = pend.map((o) => {
    const help = payHelpText(o, label(o.days, o));
    const pay = payOn(env)
      ? `<a class="btn s2" href="/bayar/${o.id}">Bayar QRIS</a>`
      : (() => { const num = String(env.WA_NUMBER || "").replace(/[^0-9]/g, ""); const t = `Halo admin, saya mau bayar pesanan #${o.id}: akun ${o.username}, paket ${label(o.days, o)}, Rp ${fmtRp(o.price)}.`; return num ? `<a class="btn s2" href="https://wa.me/${num}?text=${encodeURIComponent(t)}">Bayar via WA</a>` : ""; })();
    return `<div class="pend"><div class="pend-h"><div><div class="pend-t">Pesanan #${o.id} &middot; ${esc(label(o.days, o))}</div><div class="mut">${forTxt(o)} &middot; Rp ${fmtRp(o.price)} &middot; ${fmtDate(o.ts)}</div></div><span class="bdg pri">menunggu bayar</span></div>
      <div class="pend-a">${pay}<form method="post" action="/bayar/${o.id}/batal" class="inl" onsubmit="return confirm('Batalkan pesanan #${o.id}? Jangan dibatalkan kalau sudah terlanjur bayar.')"><button class="s n">Batalkan</button></form></div>
      <details class="stuck"><summary>Pembayaran macet / sudah bayar tapi belum masuk?</summary><p class="mut">Tunggu 1-2 menit dulu. Kalau masih belum berubah, hubungi admin. Pesannya sudah terisi nomor pesanan dan nominalnya.</p><div class="row">${payHelpLinks(env, help)}</div></details></div>`;
  }).join("");

  const st = { pending: ["menunggu bayar", "pri"], paid: ["lunas", "on"], cancel: ["batal", "off"] };
  const hist = orders.map((o) => {
    const [t, c] = st[o.status] || [o.status, "off"];
    return `<div class="oi"><div class="oi-m"><b>#${o.id} &middot; ${esc(label(o.days, o))}</b><span class="mut">${o.for_uid ? "akun " + esc(o.username) + " &middot; " : ""}Rp ${fmtRp(o.price)} &middot; ${fmtDate(o.ts)}</span></div><span class="bdg ${c}">${t}</span></div>`;
  }).join("");

  // untuk akun mana pesanan dibuat: akun ini, akun tambahan yang sudah ada, atau akun baru (username + password pilihan sendiri)
  const whoSel = String(keep.who || "") || "me";
  const whoOpt = (v, title, sub) => `<label class="opt who"><input type="radio" name="who" value="${v}"${whoSel === String(v) ? " checked" : ""}><span><b>${title}</b><small>${sub}</small></span></label>`;
  const whoOpts = whoOpt("me", "Akun ini", esc(u.username))
    + subs.map((x) => whoOpt(x.id, esc(x.username), x.vip_until > now ? "aktif, sisa " + leftLabel(x.vip_until, now) : "akun tambahan")).join("")
    + (subs.length < SUB_MAX ? whoOpt("new", "+ Akun baru", "username &amp; password sendiri") : "");
  const opts = plans.map((p) => `<label class="opt"><input type="radio" name="plan" value="${p.days}"${p.days === sel.days ? " checked" : ""}><span><b>${esc(p.label)}</b><small>${optPrice(p)}</small></span></label>`).join("");

  const subRows = subs.map((x) => {
    const xon = x.vip_until > now;
    return `<div class="sacc"><div class="sacc-h"><div><b>${esc(x.username)}</b><div class="mut">${x.banned ? "diblokir admin" : xon ? "aktif &middot; sisa " + leftLabel(x.vip_until, now) + " &middot; sampai " + fmtDate(x.vip_until) : x.vip_until ? "masa aktif habis" : "belum aktif (pesanan belum lunas)"}</div></div><span class="bdg ${xon ? "on" : "off"}">${xon ? "aktif" : "off"}</span></div>
      <div class="sacc-a"><a class="btn s2" href="/akun?who=${x.id}#beli">Perpanjang</a>
      <details class="more3"><summary class="btn s2 o">Ganti password</summary><form method="post" action="/akun/sub-pass" class="subpw"><input type="hidden" name="id" value="${x.id}">
        <label class="f">Password baru<input name="password" type="password" required minlength="8" maxlength="100" autocomplete="new-password" placeholder="minimal 8 karakter"></label>
        <label class="f">Ulangi password baru<input name="password2" type="password" required minlength="8" maxlength="100" autocomplete="new-password"></label>
        <button>Simpan password</button><p class="hint">HP yang sedang memakai akun ini harus login ulang dengan password baru.</p></form></details></div></div>`;
  }).join("");

  const chatNew = await chatUnreadUser(env, u.id);
  const nav = `<nav class="nav"><a class="brand" href="/"><img class="pp" src="/logo.png" alt=""><span>PROXY PIDZ</span></a><a class="l" href="/chat">Chat admin${chatNew ? ` <i class="dot">${chatNew}</i>` : ""}</a><form method="post" action="/keluar" class="inl"><button class="s n">Keluar</button></form></nav>`;
  const bonusCards = bonus.map((b) => `<div class="bonus"><div class="bi">&#127873;</div><div class="bt"><b>${esc(b.title)}</b><span>Tambah masa aktif <b>${durLabel(b.ms)}</b>${b.until ? " &middot; klaim sebelum " + fmtDate(b.until) : ""}</span></div>
    <form method="post" action="/akun/bonus"><input type="hidden" name="id" value="${b.id}"><button>Klaim</button></form></div>`).join("");
  const gBtn = gButton(env, "continue_with");
  const gRow = gl
    ? `<div class="kvr"><span>Google</span><b>${esc(maskEmail(gl.email || ""))}</b><form method="post" action="/akun/google-lepas" class="inl" onsubmit="return confirm('Lepas tautan Google?')"><button class="s n">Lepas</button></form></div>`
    : gBtn ? `<div class="kvr col"><span>Google</span><div class="mut" style="margin:2px 0 8px">Tautkan supaya lain kali masuk web cukup 1 ketukan, tanpa kode OTP.</div>${gBtn}</div>` : "";
  return layout("Akun - Proxy Pidz", `
  <header class="dhead"><div><div class="kick">Akun saya</div><h1 class="dh">Halo, ${esc(u.username)}</h1></div>
    <span class="pill ${on ? "on" : "off"}">${on ? "VIP aktif &middot; sisa " + leftTxt : "Belum aktif"}</span></header>
  ${msg}
  ${pendCards ? `<div class="pends">${pendCards}</div>` : ""}
  ${bonusCards ? `<div class="bonuses">${bonusCards}</div>` : ""}
  <div class="dgrid">
    <div class="card dc"><h2>Status</h2>
      <div class="kvr"><span>Status</span><b class="${on ? "ok" : ""}">${on ? "VIP aktif" : "Belum aktif"}</b></div>
      <div class="kvr"><span>Sisa</span><b>${leftTxt}</b></div>
      <div class="kvr"><span>Berlaku sampai</span><b>${on ? fmtDate(u.vip_until) : "-"}</b></div>
      <div class="kvr"><span>Login app</span><b class="mono">${esc(u.username)}</b></div>
      ${bought
        ? `<p class="mut">Pasang aplikasi lalu login dengan username dan password akun ini. Satu akun untuk satu HP.</p>${apkLink ? `<a class="btn wide" href="/unduh">Unduh aplikasi${apkName ? " v" + esc(apkName) : ""}</a>` : '<p class="mut">Link unduh belum tersedia. Hubungi admin.</p>'}`
        : `<p class="mut">${payOn(env) ? "Tombol unduh aplikasi muncul setelah pembelian pertama lunas." : "Tombol unduh aplikasi muncul setelah pembelian pertama dikonfirmasi admin."}</p>`}
    </div>
    <div class="card dc" id="beli"><h2>Beli / perpanjang</h2>
      <form method="post" action="/akun/order" id="buyf">
        <div class="lbl">Untuk akun</div><div class="opts whos">${whoOpts}</div>
        <div class="newacc" id="newacc"${whoSel === "new" ? "" : " hidden"}>
          <p class="mut">Akun baru untuk HP lain (1 akun = 1 HP). Username &amp; password ini dipakai login di aplikasi. Kamu yang mengatur dan memperpanjangnya dari halaman ini.</p>
          <label class="f">Username akun baru<input name="sub_user" value="${esc(keep.sub_user || "")}" minlength="3" maxlength="24" pattern="[A-Za-z0-9_. \\-]+" placeholder="mis. Budi HP2" autocomplete="off"><small class="hint">3-24 karakter: huruf, angka, spasi, _ . -</small></label>
          <label class="f">Password akun baru<input name="sub_pass" type="password" minlength="8" maxlength="100" autocomplete="new-password" placeholder="minimal 8 karakter"></label>
          <label class="f">Ulangi password<input name="sub_pass2" type="password" minlength="8" maxlength="100" autocomplete="new-password"></label>
        </div>
        <div class="lbl">Paket</div>${promoBanner(env)}<div class="opts">${opts}</div>
        <button style="margin-top:14px">Buat pesanan</button></form>
      <p class="mut" style="margin-bottom:0">${payOn(env) ? "Bayar lewat QRIS (DANA, GoPay, OVO, ShopeePay, m-banking). Masa aktif bertambah otomatis begitu pembayaran masuk." : "Masa aktif bertambah setelah admin mengonfirmasi pembayaran."}</p>
      <script>(function(){var f=document.getElementById('buyf'),n=document.getElementById('newacc');function up(){var c=f.querySelector('input[name=who]:checked');var on=c&&c.value==='new';n.hidden=!on;n.querySelectorAll('input').forEach(function(i){i.required=on})}f.addEventListener('change',up);up()})()</script>
    </div>
    ${subs.length ? `<div class="card dc"><h2>Akun tambahan</h2><p class="mut">Akun yang kamu pesan untuk HP lain. Login di aplikasi pakai username &amp; password masing-masing.</p>${subRows}</div>` : ""}
    <div class="card dc"><h2>Login &amp; keamanan</h2>
      <div class="kvr"><span>Email</span><b>${e ? esc(maskEmail(e.email)) : "belum ada"}</b></div>
      ${gRow}
      <p class="mut" style="margin-bottom:0">Lupa password app? <a href="/lupa">Reset lewat email</a>${e ? "" : " (butuh email; tautkan Google atau minta admin)"}.</p>
    </div>
  </div>

  <section class="card refc"><div class="ph0"><h2>Ajak teman &amp; koin</h2><span class="bdg on">${coins} koin</span></div>
    <p class="mut" style="margin-top:0">Bagikan kodemu. Tiap teman yang <b>daftar pakai kodemu lalu beli</b>: kamu dapat <b>1 koin</b>, temanmu dapat <b>1 jam gratis</b>. Koin bisa ditukar jadi masa aktif &mdash; <b>1 koin = 2 jam</b>.</p>
    <div class="refbox"><div class="refl"><div class="mut" style="font-size:12px">Kode referal kamu</div><div class="refcode">${esc(refCode)}</div></div>
      <div class="refacts">
        <button type="button" class="btn s2 o" id="refCopyCode">Salin kode</button>
        <button type="button" class="btn s2" id="refShare">Bagikan ajakan</button>
      </div></div>
    <textarea id="refMsgData" hidden>${esc(refMsg)}</textarea>

    <div class="rdm">
      <div class="rdm-top"><span class="rdm-ttl">Tukar koin jadi masa aktif</span><span class="rdm-bal">Saldo: <b>${coins}</b> koin</span></div>
      <form method="post" action="/akun/tukar" id="rdmForm" onsubmit="return confirm('Tukar koin jadi masa aktif sekarang?')">
        <div class="rdmtiers">${(() => {
          const tiers = [1, 5, 10, 25];
          if (coins > 0 && !tiers.includes(coins)) tiers.push(coins);
          tiers.sort((a, b) => a - b);
          const firstAff = tiers.find((t) => t <= coins);
          return tiers.map((t) => {
            const aff = coins >= t;
            const all = t === coins && coins > 0;
            return `<label class="rtier${aff ? "" : " off"}"><input type="radio" name="n" value="${t}"${aff ? "" : " disabled"}${t === firstAff ? " checked" : ""}><span class="rt-b"><b>${t} koin${all ? " (semua)" : ""}</b><small>= ${t * 2} jam masa aktif</small></span><span class="rt-chk">&#10003;</span></label>`;
          }).join("");
        })()}</div>
        <button class="btn wide" type="submit"${coins > 0 ? "" : " disabled"}>Tukar sekarang</button>
        <p class="hint" style="margin:10px 0 0">${coins > 0 ? `Pilih paket di atas lalu tekan <b>Tukar sekarang</b>. Masa aktif langsung bertambah.` : "Belum punya koin. Ajak teman dulu lewat tombol <b>Bagikan ajakan</b> di atas."}</p>
      </form>
    </div>

    ${invCount ? `<div style="margin-top:16px">
      <div class="ph0" style="padding:0 0 10px;border:0"><h2 style="font-size:16px">Riwayat ajakan</h2><span class="mut" style="font-size:13px">${invBought} beli &middot; ${invCount} daftar</span></div>
      <div class="reflist">${invited.map((x) => {
        const done = x.ref_done || x.ref_pending || x.vip_until > 0;
        const stat = x.ref_done ? "Sudah beli &middot; kamu dapat 1 koin" : (x.ref_pending ? "Sudah beli &middot; koin masuk saat dia buka aplikasi" : x.vip_until > 0 ? "Sudah beli" : "Baru daftar, belum beli");
        return `<div class="refitem${done ? " done" : ""}"><span class="ri-ic">${done ? "&#9989;" : "&#128100;"}</span><div class="ri-m"><b>${esc(maskName(x.username))}</b><span>${fmtDate(x.created)}</span></div><span class="ri-b"><span class="bdg ${done ? "on" : "off"}">${x.ref_done ? "+1 koin" : done ? "menunggu" : "daftar"}</span></span></div>`;
      }).join("")}</div>
      <p class="hint" style="margin-top:8px">Nama teman sengaja disamarkan demi privasi. Koin baru masuk setelah teman <b>beli</b> dan membuka aplikasi dari HP-nya.</p>
    </div>` : ""}

    <script>(function(){
      var msg=document.getElementById('refMsgData');
      function copy(t,btn,done){try{if(navigator.clipboard){navigator.clipboard.writeText(t);}else{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();}var o=btn.textContent;btn.textContent=done;setTimeout(function(){btn.textContent=o;},1600);}catch(e){}}
      var cc=document.getElementById('refCopyCode');if(cc)cc.onclick=function(){copy(${JSON.stringify(refCode)},cc,'Kode tersalin!');};
      var sh=document.getElementById('refShare');if(sh)sh.onclick=function(){var t=msg?msg.value:'';if(navigator.share){navigator.share({title:'Proxy Pidz',text:t}).catch(function(){});}else{copy(t,sh,'Ajakan tersalin!');}};
    })();</script></section>

  ${env._tutor && env._tutor.items.length ? `<section class="card hist"><div class="ph0"><h2>Video tutorial</h2></div>
    <p class="mut" style="margin-top:0">Cara pakai aplikasi. Ketuk untuk memutar.</p>
    <div class="tutvids">${env._tutor.items.map((t) => `<figure class="tutvid"><video controls preload="metadata" playsinline src="/tutor/${t.id}"></video><figcaption>${esc(t.t)}</figcaption></figure>`).join("")}</div></section>` : ""}

  <section class="card hist"><div class="ph0"><h2>Riwayat pesanan</h2>${pend.length ? `<span class="bdg pri">${pend.length} menunggu bayar</span>` : ""}</div>
    ${hist || '<p class="mut empty0">Belum ada pesanan.</p>'}</section>
  <a class="chatcta${chatNew ? " un" : ""}" href="/chat"><span>&#128172;</span><div><b>Chat admin${chatNew ? ` &middot; ${chatNew} balasan baru` : ""}</b><div class="mut">Tanya, kirim bukti bayar atau foto error. Admin membalas di sini.</div></div><i>&rsaquo;</i></a>
  <footer><span>Proxy Pidz</span><span>${esc(env.CONTACT_TEXT || "")}</span></footer>
  ${chatFab(u, chatNew)}`, nav);
}
async function webOrder(request, env, u) {
  const b = await readBody(request);
  const plans = getPlans(env);
  const plan = plans.find((p) => p.days === planNum(b.plan));
  const keep = { who: String(b.who || "me").slice(0, 12), sub_user: normUser(b.sub_user) };
  const fail = async (t, stc = 400) => page(await webAccount(request, env, u, bad(t), planNum(b.plan) || 0, keep), stc);
  if (!plan) return fail("Pilih paket dulu.");
  const pend = await env.DB.prepare("SELECT COUNT(*) AS n FROM orders WHERE user_id = ? AND status = 'pending'").bind(u.id).first();
  if ((pend?.n || 0) >= 3) return fail("Masih ada 3 pesanan belum dibayar. Selesaikan atau batalkan dulu.");
  let target = { id: u.id, username: u.username }, forUid = 0;
  if (keep.who === "new") {
    const name = keep.sub_user, pw = String(b.sub_pass || "");
    if (!USER_RE.test(name)) return fail("Username akun baru tidak valid. Pakai 3-24 karakter: huruf, angka, spasi, _ . -");
    if (pw.length < 8 || pw.length > 100) return fail("Password akun baru minimal 8 karakter.");
    if (pw !== String(b.sub_pass2 || "")) return fail("Ulangi password akun baru: kedua password harus sama.");
    const cnt = await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE owner_id = ?").bind(u.id).first();
    if ((cnt?.n || 0) >= SUB_MAX) return fail("Maksimal " + SUB_MAX + " akun tambahan. Hubungi admin kalau butuh lebih.");
    if (await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(name).first()) return fail("Username \"" + name + "\" sudah dipakai. Pilih yang lain.");
    if (!(await rateHit(env, "sub:" + u.id, 10, 3600 * 1000))) return fail("Terlalu banyak akun baru dibuat. Coba lagi nanti.", 429);
    await env.DB.prepare("INSERT INTO users(username, pass, contact, created, owner_id) VALUES(?,?,?,?,?)").bind(name, await hashPassword(pw), "", Date.now(), u.id).run();
    const nu = await env.DB.prepare("SELECT id, username FROM users WHERE username = ? COLLATE NOCASE").bind(name).first();
    target = nu; forUid = nu.id;
  } else if (/^\d+$/.test(keep.who)) {
    const su = await env.DB.prepare("SELECT id, username FROM users WHERE id = ? AND owner_id = ?").bind(parseInt(keep.who, 10), u.id).first();
    if (!su) return fail("Akun tambahan itu tidak ditemukan.");
    target = su; forUid = su.id;
  }
  await env.DB.prepare("INSERT INTO orders(user_id, username, days, price, ts, status, for_uid, bonus_ms) VALUES(?,?,?,?,?, 'pending', ?, ?)").bind(u.id, target.username, plan.days, plan.price, Date.now(), forUid, plan.bonus || 0).run();
  const o = await env.DB.prepare("SELECT id FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 1").bind(u.id).first();
  if (forUid) await maybeBackup(env, false, 5 * 60 * 1000);
  if (payOn(env)) return new Response(null, { status: 303, headers: { location: "/bayar/" + o.id } });
  return page(orderPage(env, { id: o.id, username: target.username, label: planLabelB(plan), price: plan.price }));
}
// POST /akun/sub-pass: pemilik mengganti password akun tambahannya (HP yang memakai akun itu harus login ulang)
async function webSubPass(request, env, u) {
  const b = await readBody(request);
  const fail = async (t) => page(await webAccount(request, env, u, bad(t)), 400);
  const su = await env.DB.prepare("SELECT id, username FROM users WHERE id = ? AND owner_id = ?").bind(parseInt(b.id, 10) || 0, u.id).first();
  if (!su) return fail("Akun tambahan itu tidak ditemukan.");
  const pw = String(b.password || "");
  if (pw.length < 8 || pw.length > 100) return fail("Password minimal 8 karakter.");
  if (pw !== String(b.password2 || "")) return fail("Kedua password harus sama.");
  await env.DB.prepare("UPDATE users SET pass = ?, fails = 0, locked_until = 0 WHERE id = ?").bind(await hashPassword(pw), su.id).run();
  await env.DB.prepare("UPDATE sessions SET expires = 0 WHERE user_id = ?").bind(su.id).run();
  authCache.clear();
  return page(await webAccount(request, env, u, okMsg("Password akun " + su.username + " sudah diganti. HP yang memakai akun itu perlu login ulang dengan password baru.")));
}

// ===================== Bayar QRIS otomatis (kasir: app Pantau Notif di HP) =====================
// Env Vercel:
//   QRIS_STATIC    : kode QRIS statis milikmu (teks yang diawali 000201)
//   WEBHOOK_SECRET : kunci rahasia, isi sama persis di app Pantau Notif (aturan Pembayaran DANA > Kunci rahasia)
// Kalau salah satu kosong, web memakai cara lama (bayar via WA, admin tekan "Sudah bayar").
// Endpoint untuk app Pantau Notif:
//   POST /api/payment/webhook  uang masuk (dari notif DANA)
//   GET  /api/pending          pesanan yang sedang menunggu bayar (HP menyalakan layar kasir)
//   GET/POST /api/settings     batas waktu bayar + kode unik (diatur dari tab Atur di app)
const payOn = (env) => !!(env.QRIS_STATIC && env.WEBHOOK_SECRET);
const PAY_DEFAULT = { orderMinutes: 30, codeMax: 99 };

function qrisCrc(str) {
  let crc = 0xffff;
  for (const b of enc.encode(str)) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
function qrisTags(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    const tag = s.slice(i, i + 2), len = Number(s.slice(i + 2, i + 4));
    if (!/^\d{2}$/.test(tag) || !Number.isInteger(len)) throw new Error("Format QRIS tidak dikenali.");
    const val = s.slice(i + 4, i + 4 + len);
    if (val.length !== len) throw new Error("Kode QRIS terpotong.");
    out.push([tag, val]);
    i += 4 + len;
  }
  return out;
}
// Masalah pada QRIS_STATIC (teks), atau "" kalau benar.
function qrisProblem(raw) {
  const s = String(raw || "").trim();
  if (!s.startsWith("000201")) return "QRIS_STATIC bukan kode QRIS (harus diawali 000201).";
  if (!/6304[0-9A-Fa-f]{4}$/.test(s)) return "QRIS_STATIC tidak lengkap (CRC di akhir tidak ada).";
  if (qrisCrc(s.slice(0, -4)) !== s.slice(-4).toUpperCase()) return "QRIS_STATIC salah salin (CRC tidak cocok).";
  try { qrisTags(s); } catch (e) { return "QRIS_STATIC: " + e.message; }
  return "";
}
const qrisMerchant = (raw) => { try { return (qrisTags(String(raw).trim()).find(([t]) => t === "59") || [])[1] || ""; } catch { return ""; } };
// QRIS statis + nominal -> QRIS bernominal (tip dihapus, CRC dihitung ulang)
function qrisAmount(raw, amount) {
  const tags = qrisTags(String(raw).trim()).filter(([t]) => !["54", "55", "56", "57", "63"].includes(t));
  const pi = tags.findIndex(([t]) => t === "01");
  if (pi >= 0) tags[pi] = ["01", "12"];
  tags.push(["54", String(Math.round(amount))]);
  tags.sort((a, b) => Number(a[0]) - Number(b[0]));
  const body = tags.map(([t, v]) => t + String(v.length).padStart(2, "0") + v).join("") + "6304";
  return body + qrisCrc(body);
}

async function paySettings(env) {
  let s = {};
  try { s = JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'pay_settings'").first())?.v || "{}"); } catch {}
  return {
    orderMinutes: Number(s.orderMinutes) >= 1 ? Math.min(1440, Math.round(s.orderMinutes)) : PAY_DEFAULT.orderMinutes,
    codeMax: Number(s.codeMax) >= 9 ? Math.min(999, Math.round(s.codeMax)) : PAY_DEFAULT.codeMax,
  };
}
function sameStr(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) d |= a.charCodeAt(i % (a.length || 1)) ^ b.charCodeAt(i);
  return d === 0;
}
// Kiriman dari app sah kalau membawa X-Webhook-Secret yang sama, atau X-Signature = sha256=HMAC(secret, isi).
async function payAuth(request, env, raw) {
  const secret = String(env.WEBHOOK_SECRET || "");
  if (!secret) return false;
  if (sameStr(request.headers.get("x-webhook-secret") || "", secret)) return true;
  const sig = request.headers.get("x-signature") || "";
  return !!sig && raw != null && sameStr(sig, "sha256=" + (await hmacHex(secret, raw)));
}

// Tandai lunas + tambah masa aktif. Aman dipanggil berkali-kali: hanya yang pertama mengubah data.
async function markOrderPaid(env, id, auto) {
  const o = await env.DB.prepare(
    "UPDATE orders SET status = 'paid', paid_ts = ? WHERE id = ? AND " + (auto ? "status IN ('pending', 'cancel')" : "status = 'pending'") + " RETURNING user_id, days, for_uid, bonus_ms, price, reseller_id"
  ).bind(Date.now(), id).first();
  if (!o) return false;
  // order top-up saldo reseller: tambah saldo, bukan VIP
  if (o.reseller_id && o.reseller_id > 0) {
    const r = await env.DB.prepare("UPDATE resellers SET saldo = saldo + ? WHERE id = ? RETURNING saldo").bind(o.price, o.reseller_id).first();
    if (r) await rsTxLog(env, o.reseller_id, "topup", o.price, r.saldo, "top-up (pesanan #" + id + ")");
    try { await env.DB.prepare("DELETE FROM payamt WHERE order_id = ?").bind(id).run(); } catch {}
    return true;
  }
  const ms = Math.round(o.days * 86400000) + Math.max(0, Number(o.bonus_ms) || 0); // + bonus promo yang tercatat di pesanan
  const target = o.for_uid || o.user_id; // pesanan akun tambahan: masa aktif masuk ke akun itu, bukan ke akun pembeli
  await env.DB.prepare("UPDATE users SET vip_until = MAX(vip_until, ?) + ? WHERE id = ?").bind(Date.now(), ms, target).run();
  await vipLog(env, target, Date.now(), ms, "order");
  try { await env.DB.prepare("DELETE FROM payamt WHERE order_id = ?").bind(id).run(); } catch {}
  // hadiah referral TIDAK dibayar di sini. Hanya ditandai "menunggu" lalu divalidasi ketat saat pembeli login di app
  // (device & IP ketahuan di situ) -> cegah nuyul. Lihat settleReferral().
  try { await env.DB.prepare("UPDATE users SET ref_pending = 1 WHERE id = ? AND ref_by > 0 AND ref_done = 0").bind(o.user_id).run(); } catch {}
  return true;
}

const REF_FREE_MS = 3600000;    // pembeli yang daftar pakai kode: +1 jam gratis saat pertama kali beli
const REF_COIN_HOURS = 2;       // 1 koin ditukar jadi 2 jam masa aktif
function ref6() { const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = ""; for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
// pastikan user punya kode referal unik (dibuat saat pertama dibutuhkan)
async function ensureRefCode(env, u) {
  if (u && u.ref_code) return u.ref_code;
  for (let i = 0; i < 6; i++) {
    const c = ref6();
    try { await env.DB.prepare("UPDATE users SET ref_code = ? WHERE id = ? AND (ref_code IS NULL OR ref_code = '')").bind(c, u.id).run(); } catch {}
    const cur = (await env.DB.prepare("SELECT ref_code FROM users WHERE id = ?").bind(u.id).first())?.ref_code;
    if (cur) { u.ref_code = cur; return cur; }
  }
  return (u && u.ref_code) || "";
}
async function userByRefCode(env, code) {
  const c = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
  if (c.length < 4) return null;
  return (await env.DB.prepare("SELECT id, username FROM users WHERE ref_code = ?").bind(c).first()) || null;
}
const REF_DAILY_CAP = 30;       // maksimal koin referral per pengaju per hari (rem laju nuyul massal)
async function refTagUsed(env, tag) { try { return !!(await env.DB.prepare("SELECT 1 FROM ref_used WHERE tag = ?").bind(tag).first()); } catch { return false; } }
async function refTagMark(env, tag) { try { await env.DB.prepare("INSERT OR IGNORE INTO ref_used(tag, ts) VALUES(?, ?)").bind(tag, Date.now()).run(); } catch {} }
// hadiah referral divalidasi di sini (dipanggil saat pembeli login di app, device & IP ketahuan). Sekali per user.
// Ditolak (tanpa hadiah) kalau terindikasi nuyul: ajak diri sendiri, device/IP sama dengan pengaju, atau device/IP
// itu sudah pernah dipakai klaim. Pembeli tetap VIP dari pesanannya; yang tidak diberi hanya BONUS referral-nya.
async function settleReferral(env, uid, device, ip) {
  try {
    const u = await env.DB.prepare("SELECT id, ref_by, ref_done, ref_pending, reg_ip, device FROM users WHERE id = ?").bind(uid).first();
    if (!u || u.ref_done || u.ref_by <= 0) return;
    // kunci dulu supaya tidak dobel walau login beberapa kali bersamaan
    await env.DB.prepare("UPDATE users SET ref_done = 1, ref_pending = 0 WHERE id = ?").bind(uid).run();
    const ref = await env.DB.prepare("SELECT id, device, reg_ip FROM users WHERE id = ?").bind(u.ref_by).first();
    if (!ref || ref.id === uid) return;
    const dev = String(device || u.device || "").trim();
    const bip = String(ip || u.reg_ip || "").trim();
    const refIp = String(ref.reg_ip || "").trim();
    const refDev = String(ref.device || "").trim();
    // indikasi nuyul -> batalkan hadiah
    if ((dev && refDev && dev === refDev) || (bip && (bip === refIp)) ||
        (dev && await refTagUsed(env, "dev:" + dev)) || (bip && await refTagUsed(env, "ip:" + bip))) {
      await devLog(env, uid, dev, "", bip, "referral ditolak (indikasi nuyul)");
      return;
    }
    // batas harian per pengaju
    const day = dayKey(Date.now());
    const cur = Number((await env.DB.prepare("SELECT n FROM ref_earn WHERE ref_id = ? AND day = ?").bind(ref.id, day).first())?.n) || 0;
    if (cur >= REF_DAILY_CAP) { await devLog(env, uid, dev, "", bip, "referral ditunda (batas harian pengaju)"); return; }
    // lolos -> tandai device/IP sekali pakai, beri hadiah
    if (dev) await refTagMark(env, "dev:" + dev);
    if (bip) await refTagMark(env, "ip:" + bip);
    await env.DB.prepare("INSERT INTO ref_earn(ref_id, day, n) VALUES(?,?,1) ON CONFLICT(ref_id, day) DO UPDATE SET n = n + 1").bind(ref.id, day).run();
    await env.DB.prepare("UPDATE users SET vip_until = MAX(vip_until, ?) + ? WHERE id = ?").bind(Date.now(), REF_FREE_MS, uid).run();
    await vipLog(env, uid, Date.now(), REF_FREE_MS, "ref_free");
    await env.DB.prepare("UPDATE users SET coins = coins + 1 WHERE id = ?").bind(ref.id).run();
    const buyer = await env.DB.prepare("SELECT username FROM users WHERE id = ?").bind(uid).first();
    await coinLog(env, ref.id, "earn", 1, "dari " + maskName(buyer?.username));
  } catch {}
}
async function coinLog(env, uid, kind, n, note) {
  try { await env.DB.prepare("INSERT INTO coin_log(ts, user_id, kind, n, note) VALUES(?,?,?,?,?)").bind(Date.now(), uid, kind, n, String(note || "")).run(); } catch {}
}
// tukar koin -> masa aktif. Hanya memberi jam untuk koin yang BENAR-BENAR berkurang (aman dari dobel/balapan).
async function coinRedeem(env, uid, nRaw) {
  const n = Math.max(1, Math.min(1000, parseInt(nRaw, 10) || 0));
  const before = Number((await env.DB.prepare("SELECT coins FROM users WHERE id = ?").bind(uid).first())?.coins) || 0;
  if (before < n) return { error: "kurang" };
  await env.DB.prepare("UPDATE users SET coins = coins - ? WHERE id = ? AND coins >= ?").bind(n, uid, n).run();
  const after = Number((await env.DB.prepare("SELECT coins FROM users WHERE id = ?").bind(uid).first())?.coins);
  const spent = before - (isNaN(after) ? before : after);
  if (spent <= 0) return { error: "gagal" };
  const ms = spent * REF_COIN_HOURS * 3600000;
  await env.DB.prepare("UPDATE users SET vip_until = MAX(vip_until, ?) + ? WHERE id = ?").bind(Date.now(), ms, uid).run();
  await vipLog(env, uid, Date.now(), ms, "coin");
  await coinLog(env, uid, "redeem", spent, spent + " koin -> " + (spent * REF_COIN_HOURS) + " jam");
  return { hours: spent * REF_COIN_HOURS };
}

async function afterSignupOrder(env, uid) {
  if (!payOn(env)) return "/akun?baru=1";
  const o = await env.DB.prepare("SELECT id FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 1").bind(uid).first();
  return o ? "/bayar/" + o.id : "/akun?baru=1";
}

// Beri pesanan nominal unik (harga + kode 1..codeMax) yang tidak sedang dipakai pesanan lain.
async function payAssign(env, o) {
  const now = Date.now();
  if (o.pay_total && o.pay_exp > now) return o;
  const st = await paySettings(env);
  const exp = now + st.orderMinutes * 60000;
  if (Math.random() < 0.1) await env.DB.prepare("DELETE FROM payamt WHERE exp < ?").bind(now - 3 * 86400000).run();
  for (let i = 0; i < 40; i++) {
    const code = 1 + Math.floor(Math.random() * st.codeMax);
    const total = o.price + code;
    const got = await env.DB.prepare(
      "INSERT INTO payamt(total, order_id, exp) VALUES(?, ?, ?) ON CONFLICT(total) DO UPDATE SET order_id = excluded.order_id, exp = excluded.exp WHERE payamt.exp < ? OR payamt.order_id = excluded.order_id RETURNING order_id"
    ).bind(total, o.id, exp, now).first();
    if (!got || Number(got.order_id) !== Number(o.id)) continue;
    if (o.pay_total && o.pay_total !== total) await env.DB.prepare("DELETE FROM payamt WHERE total = ? AND order_id = ?").bind(o.pay_total, o.id).run();
    await env.DB.prepare("UPDATE orders SET pay_code = ?, pay_total = ?, pay_exp = ?, pay_shown = ? WHERE id = ?").bind(code, total, exp, now, o.id).run();
    return { ...o, pay_code: code, pay_total: total, pay_exp: exp, pay_shown: now };
  }
  return null;
}

// GET /bayar/<id>: halaman QRIS untuk pesanan milik pembeli yang sedang login.
async function payPage(env, u, id) {
  let o = id ? await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").bind(id, u.id).first() : null;
  if (!o) return gotoAkun("");
  if (o.status === "paid") return gotoAkun("?bayar=" + id);
  if (o.status !== "pending") return gotoAkun("");
  const info = { id: o.id, username: o.for_uid ? o.username : u.username, label: orderLabel(o), price: o.price };
  if (!payOn(env) || qrisProblem(env.QRIS_STATIC)) return page(orderPage(env, info));
  o = await payAssign(env, o);
  if (!o) return page(orderPage(env, info, "Sedang banyak pesanan dengan harga yang sama. Coba lagi sebentar, atau bayar lewat admin."));
  const qr = qrisAmount(env.QRIS_STATIC, o.pay_total);
  const merchant = qrisMerchant(env.QRIS_STATIC);
  const nav = `<nav class="nav"><a class="brand" href="/"><img class="pp" src="/logo.png" alt="">PROXY PIDZ</a><a class="l" href="/akun">Akun</a></nav>`;
  return page(layout("Bayar pesanan #" + o.id + " - Proxy Pidz", `
  ${nav}
  <section class="pay">
    <div class="kick">Pesanan #${o.id} &middot; ${esc(info.label)}</div>
    <h2 style="margin-top:8px">Scan untuk bayar</h2>
    ${o.for_uid ? `<p class="mut" style="margin:0 0 4px">Untuk akun tambahan <b>${esc(info.username)}</b>.</p>` : ""}
    <div class="card paycard">
      <div class="qrbox"><img id="qr" alt="QRIS pesanan #${o.id}"><p>${esc(merchant ? "QRIS " + merchant : "QRIS")}</p></div>
      <div class="paytotal" id="total">Rp ${fmtRp(o.pay_total)}</div>
      <p class="mut">Nominal sudah terisi otomatis. Kalau diminta mengetik, bayar <b>tepat Rp ${fmtRp(o.pay_total)}</b> supaya langsung terdeteksi.</p>
      <table class="sum">
        <tr><td>Akun</td><td>${esc(info.username)}</td></tr>
        <tr><td>Paket</td><td>${esc(info.label)}</td></tr>
        <tr><td>Harga</td><td>Rp ${fmtRp(o.price)}</td></tr>
        <tr><td>Kode unik</td><td>Rp ${fmtRp(o.pay_code)}</td></tr>
      </table>
      <div class="paystate" id="state"><span class="pdot"></span><span id="stateText">Menunggu pembayaran</span></div>
      <p class="mut" id="left"></p>
      <div class="row"><a class="btn" id="save" download="QRIS-pesanan-${o.id}.png">Simpan gambar QR</a><a class="btn o" href="/akun">Kembali ke akun</a></div>
      <p class="mut">Bayar dari HP ini? Simpan gambar QR, lalu buka DANA / GoPay / OVO / m-banking &gt; Scan &gt; pilih dari galeri.</p>
      <div class="stuckbox" id="stuck"><b>Pembayaran macet?</b><span class="mut">Sudah bayar tapi status belum berubah lebih dari 2 menit, QR tidak bisa di-scan, atau waktu habis? Hubungi admin, nomor pesanan dan nominal sudah terisi.</span><div class="row">${payHelpLinks(env, payHelpText({ ...o, username: info.username }, info.label))}</div></div>
      <form method="post" action="/bayar/${o.id}/batal" id="cancel" class="paycancel" onsubmit="return confirm('Batalkan pesanan #${o.id}? Jangan dibatalkan kalau sudah terlanjur bayar.')"><button class="s n">Batalkan pesanan</button></form>
    </div>
  </section>
  <style>
  .paycard{max-width:440px}.qrbox{background:#fff;border-radius:12px;padding:14px;max-width:300px;margin:0 auto 14px}.qrbox img{display:block;width:100%;aspect-ratio:1;image-rendering:pixelated}
  .qrbox p{margin:8px 0 0;text-align:center;color:#1a1a1a;font-weight:600;font-size:14px}
  .paytotal{font:700 40px/1.1 var(--disp);letter-spacing:.01em;margin:6px 0 8px;font-variant-numeric:tabular-nums}
  .paystate{display:flex;align-items:center;gap:10px;font-weight:600;margin:6px 0 2px}.pdot{width:10px;height:10px;border-radius:50%;background:#e0a33a;animation:pp 1.6s ease-in-out infinite}
  .stuckbox{margin:16px 0 0;padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--bg2);display:grid;gap:6px;transition:border-color .3s,background .3s}.stuckbox .row{margin-top:4px}
  .stuckbox.hot{border-color:#f0b44c;background:#fff7e8}
  .paycancel{margin:14px 0 0;padding-top:14px;border-top:1px solid var(--line)}.paycancel button{margin:0}.paystate.ok{color:var(--ok)}.paystate.ok .pdot{background:var(--ok);animation:none}.paystate.bad .pdot{background:var(--bad);animation:none}
  @keyframes pp{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.pdot{animation:none}}
  </style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
  <script>
  (function(){
    var QR=${JSON.stringify(qr)}, EXP=${o.pay_exp}, ID=${o.id}, done=false;
    try{var q=qrcode(0,'M');q.addData(QR);q.make();var url=q.createDataURL(8,4);document.getElementById('qr').src=url;document.getElementById('save').href=url;}
    catch(e){document.getElementById('qr').alt='QR gagal dimuat. Muat ulang halaman.';}
    var T0=Date.now();
    function left(){var ms=EXP-Date.now();if(done)return;if(ms<=0||Date.now()-T0>120000)document.getElementById('stuck').classList.add('hot');if(ms<=0){document.getElementById('left').textContent='Waktu bayar habis. Muat ulang halaman untuk QR baru.';return;}
      document.getElementById('left').textContent='Sisa waktu '+Math.floor(ms/60000)+'.'+String(Math.floor(ms%60000/1000)).padStart(2,'0');}
    setInterval(left,1000);left();
    function poll(){if(done)return;fetch('/bayar/'+ID+'/status',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
      if(d.status==='paid'){done=true;var s=document.getElementById('state');s.className='paystate ok';document.getElementById('stateText').textContent='Lunas! Masa aktif sudah bertambah.';
        document.getElementById('left').textContent='Kembali ke akun...';document.getElementById('save').style.display='none';document.getElementById('cancel').style.display='none';document.getElementById('stuck').style.display='none';document.getElementById('qr').style.opacity='.15';setTimeout(function(){location.href='/akun?bayar='+ID},2500);}
      else if(d.status==='cancel'){done=true;document.getElementById('cancel').style.display='none';document.getElementById('save').style.display='none';document.getElementById('qr').style.opacity='.15';document.getElementById('state').className='paystate bad';document.getElementById('stateText').textContent='Pesanan dibatalkan.';}
    }).catch(function(){}).then(function(){if(!done)setTimeout(poll,document.hidden?8000:2500)});}
    poll();document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
  })();
  </script>`, ""));
}

// POST /bayar/<id>/batal: pembeli membatalkan pesanannya sendiri.
// Nominal unik tetap dicadangkan sampai batas waktunya, jadi kalau ternyata sudah terlanjur bayar, pesanan tetap aktif otomatis.
async function payCancel(env, u, id) {
  const o = await env.DB.prepare("UPDATE orders SET status = 'cancel' WHERE id = ? AND user_id = ? AND status = 'pending' RETURNING id").bind(id, u.id).first();
  if (!o) {
    const cur = await env.DB.prepare("SELECT status FROM orders WHERE id = ? AND user_id = ?").bind(id, u.id).first();
    return gotoAkun(cur && cur.status === "paid" ? "?bayar=" + id : "");
  }
  return gotoAkun("?batal=" + id);
}

// GET /bayar/<id>/status (dibaca halaman bayar)
async function payStatus(env, u, id) {
  const o = await env.DB.prepare("SELECT status, paid_ts, pay_exp FROM orders WHERE id = ? AND user_id = ?").bind(id, u.id).first();
  return json(o ? { status: o.status, paidAt: o.paid_ts || 0, expiresAt: o.pay_exp || 0 } : { status: "missing" }, o ? 200 : 404);
}

function parseRp(text) {
  const m = /(?:rp|idr)\.?\s*([0-9][0-9.,]*)/i.exec(text || "");
  if (!m) return 0;
  const n = m[1].replace(/[.,]+$/, "").replace(/[.,]\d{1,2}$/, "").replace(/[^0-9]/g, "");
  return n ? Number(n) : 0;
}

// POST /api/payment/webhook: app Pantau Notif melihat notif DANA "uang masuk".
async function payWebhook(request, env) {
  if (request.method !== "POST") return json({ ok: true, hint: "Endpoint ini menerima POST dari aplikasi Pantau Notif." });
  if (!env.WEBHOOK_SECRET) return json({ ok: false, error: "WEBHOOK_SECRET belum diisi di Vercel." }, 503);
  const raw = await request.text();
  if (!(await payAuth(request, env, raw))) return json({ ok: false, error: "Kunci rahasia salah." }, 401);
  let p = {};
  try { p = JSON.parse(raw); } catch { p = Object.fromEntries(new URLSearchParams(raw)); }
  const text = [p.title, p.text].filter(Boolean).join(" ");
  const amount = Math.round(Number(p.amount)) || parseRp(text);
  const id = String(p.id || "").slice(0, 80) || (await sha256Hex(raw));
  const now = Date.now();
  const fresh = await env.DB.prepare("INSERT INTO paylog(id, ts, amount, order_id, text) VALUES(?, ?, ?, 0, ?) ON CONFLICT(id) DO NOTHING RETURNING id")
    .bind(id, now, amount || 0, String(text).slice(0, 200)).first();
  if (!fresh) return json({ ok: true, duplicate: true });
  if (Math.random() < 0.05) await env.DB.prepare("DELETE FROM paylog WHERE ts < ?").bind(now - 60 * 86400000).run();
  if (!amount) return json({ ok: true, matched: false, reason: "no amount" });
  const m = await env.DB.prepare("SELECT a.order_id, o.status FROM payamt a JOIN orders o ON o.id = a.order_id WHERE a.total = ?").bind(amount).first();
  if (!m || !["pending", "cancel"].includes(m.status)) return json({ ok: true, matched: false });
  await markOrderPaid(env, m.order_id, true);
  await env.DB.prepare("UPDATE paylog SET order_id = ? WHERE id = ?").bind(m.order_id, id).run();
  return json({ ok: true, matched: true, order: String(m.order_id) });
}

// GET /api/pending: daftar pesanan yang sedang menunggu bayar, untuk layar kasir di HP. Tanpa data pembeli.
async function payPending(request, env) {
  const now = Date.now();
  const rows = (await env.DB.prepare("SELECT id, days, pay_total, pay_shown, pay_exp FROM orders WHERE status = 'pending' AND pay_exp > ? ORDER BY pay_shown").bind(now).all()).results || [];
  const orders = rows.map((o) => ({ id: String(o.id), total: o.pay_total, createdAt: o.pay_shown, expiresAt: o.pay_exp, site: "Proxy Pidz", desc: orderLabel(o) }));
  const out = { orders, order: orders[orders.length - 1] || null, now };
  const ids = (new URL(request.url).searchParams.get("ids") || "").split(",").map((x) => parseInt(x, 10)).filter((x) => x > 0).slice(0, 50);
  if (ids.length) {
    const got = (await env.DB.prepare("SELECT id, status, paid_ts, pay_exp FROM orders WHERE id IN (" + ids.map(() => "?").join(",") + ")").bind(...ids).all()).results || [];
    const map = Object.fromEntries(got.map((o) => [o.id, o]));
    out.statuses = Object.fromEntries(ids.map((i) => {
      const o = map[i];
      if (!o) return [i, { status: "missing" }];
      if (o.status === "paid") return [i, { status: "paid", paidAt: o.paid_ts || now }];
      if (o.status === "pending" && o.pay_exp > now) return [i, { status: "pending" }];
      return [i, { status: "expired" }];
    }));
  }
  return json(out);
}

// GET/POST /api/settings: diatur dari tab Atur di app Pantau Notif (POST wajib kunci rahasia).
async function paySettingsApi(request, env) {
  if (request.method === "POST") {
    if (!(await payAuth(request, env, null))) return json({ ok: false, error: "Kunci rahasia salah." }, 401);
    let b = {};
    try { b = JSON.parse(await request.text()); } catch {}
    const cur = await paySettings(env);
    if (b.orderMinutes !== undefined) {
      const m = Math.round(Number(b.orderMinutes));
      if (!(m >= 1 && m <= 1440)) return json({ ok: false, error: "Batas waktu bayar harus 1 sampai 1440 menit." }, 400);
      cur.orderMinutes = m;
    }
    if (b.codeMax !== undefined) {
      const c = Math.round(Number(b.codeMax));
      if (!(c >= 9 && c <= 999)) return json({ ok: false, error: "Kode unik maksimal harus 9 sampai 999." }, 400);
      cur.codeMax = c;
    }
    await env.DB.prepare("INSERT INTO kv(k, v) VALUES('pay_settings', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(cur)).run();
    return json({ ok: true, settings: cur });
  }
  return json({ settings: await paySettings(env), secretRequired: true });
}

// Pesan di /akun setelah kembali dari halaman bayar.
async function payReturnMsg(env, u, id) {
  const o = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").bind(id, u.id).first();
  if (!o) return "";
  return o.status === "paid"
    ? okMsg("Pembayaran pesanan #" + id + " diterima. Masa aktif " + (o.for_uid ? "akun " + o.username : "") + " sudah bertambah, selamat memakai.").replace("aktif  sudah", "aktif sudah")
    : `<div class="alert">Pembayaran pesanan #${id} belum terdeteksi. Kalau sudah bayar, tunggu 1-2 menit lalu muat ulang halaman ini. Masih belum? <a href="/chat?pesan=${encodeURIComponent(payHelpText(o, orderLabel(o)))}">Chat admin</a>.</div>`;
}

const goLogin = (plan) => new Response(null, { status: 303, headers: { location: "/masuk" + (plan ? "?plan=" + plan : "") } });

// ---------- admin ----------
async function adminOk(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const c = /(?:^|;\s*)adm=([^;]+)/.exec(request.headers.get("cookie") || "");
  if (!c) return false;
  const [exp, sig] = c[1].split(".");
  if (!exp || !sig || parseInt(exp, 10) < Date.now()) return false;
  return safeEq(await hmacHex(env.ADMIN_PASSWORD, "adm:" + exp), sig);
}
function adminLoginPage(msg = "") {
  return layout("Admin - Proxy Pidz", `
  <div class="lg"><img class="pp big" src="/logo.png" alt="Proxy Pidz"><div class="kick">Panel admin</div>
  ${msg}
  <div class="card"><form method="post" action="/admin/login">
    <label class="f">Password admin<input name="password" type="password" required autofocus></label>
    <br><button>Masuk</button></form></div></div>`);
}
async function adminRoute(request, env, p, method) {
  if (p === "/admin/login" && method === "POST") {
    if (!env.ADMIN_PASSWORD) return page(adminLoginPage(`<div class="card bad">ADMIN_PASSWORD belum diatur di Worker.</div>`), 500);
    if (!(await rateHit(env, "adm:" + clientIp(request), 10, 15 * 60 * 1000))) return page(adminLoginPage(`<div class="card bad">Terlalu banyak percobaan.</div>`), 429);
    const b = await readBody(request);
    if (!safeEq(await sha256Hex(String(b.password || "")), await sha256Hex(env.ADMIN_PASSWORD))) {
      return page(adminLoginPage(`<div class="card bad">Password salah.</div>`), 401);
    }
    const exp = String(Date.now() + 8 * 3600 * 1000);
    const sig = await hmacHex(env.ADMIN_PASSWORD, "adm:" + exp);
    return new Response(null, { status: 303, headers: { location: "/admin", "set-cookie": `adm=${exp}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800` } });
  }
  if (!(await adminOk(request, env))) return page(adminLoginPage(), 200);

  if (p === "/admin/logout" && method === "POST") {
    return new Response(null, { status: 303, headers: { location: "/admin", "set-cookie": "adm=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict" } });
  }
  if (p === "/admin/stok" && method === "GET") {
    const q = new URL(request.url).searchParams;
    const cc = String(q.get("cc") || "id").toLowerCase().slice(0, 2), state = nn(q.get("state")), city = String(q.get("city") || ""), asn = String(q.get("asn") || "").replace(/[^0-9]/g, ""), zip = String(q.get("zip") || "").replace(/[^0-9]/g, "").slice(0, 5);
    diCache.clear();
    const out = { masukan: { cc, state, city, asn, zip }, hasil: await diResolve(env, cc, state, city, asn, zip) };
    out.daftar_kota_cocok = city ? ((await diList(env, cc, "city", asn, [], "")) || []).filter((x) => nn(x.name).includes(nn(city)) || nn(city).includes(nn(x.name))).slice(0, 5) : [];
    out.jumlah_kota_di_daftar = ((await diList(env, cc, "city", asn, [], "")) || []).length;
    return new Response(JSON.stringify(out, null, 1), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
  }
  if (p === "/admin/backup" && method === "GET") {
    const body = JSON.stringify(await buildBackup(env));
    return new Response(body, { headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="proxypidz-cadangan.json"', "cache-control": "no-store" } });
  }
  if (p === "/admin/backup-send" && method === "POST") {
    await maybeBackup(env, true);
    return new Response(null, { status: 303, headers: { location: "/admin#backup" } });
  }
  if (p === "/admin/restore" && method === "POST") {
    const rb = await readBody(request);
    const msg = await restoreBackup(env, String(rb.data || ""));
    return page(layout("Pulihkan - Proxy Pidz", `<div class="lg"><div class="card">${esc(msg)}</div><br><a class="btn" href="/admin#user">Kembali ke admin</a></div>`));
  }
  if (p === "/admin/apk/start" && method === "POST") return json(await adminApkStart(env, await readBody(request)));
  if (p === "/admin/apk/part" && method === "POST") return json(await adminApkPart(env, await readBody(request)));
  if (p === "/admin/apk/finish" && method === "POST") return json(await adminApkFinish(env, await readBody(request), new URL(request.url).origin));
  if (p === "/admin/music/start" && method === "POST") return json(await adminMusicStart(env, await readBody(request)));
  if (p === "/admin/music/part" && method === "POST") return json(await adminMusicPart(env, await readBody(request)));
  if (p === "/admin/music/finish" && method === "POST") return json(await adminMusicFinish(env, await readBody(request)));
  if (p === "/admin/tutor/start" && method === "POST") return json(await adminTutorStart(env, await readBody(request)));
  if (p === "/admin/tutor/part" && method === "POST") return json(await adminTutorPart(env, await readBody(request)));
  if (p === "/admin/tutor/finish" && method === "POST") return json(await adminTutorFinish(env, await readBody(request)));
  if (p === "/admin/bonus/preview" && method === "GET") {
    const q = Object.fromEntries(new URL(request.url).searchParams.entries());
    const t = await bonusTargets(env, q);
    const names = t.ids.length ? ((await env.DB.prepare("SELECT username FROM users WHERE id IN (" + t.ids.slice(0, 40).map(() => "?").join(",") + ")").bind(...t.ids.slice(0, 40)).all()).results || []).map((r) => r.username) : [];
    return json({ n: t.ids.length, desc: t.desc, names });
  }
  if (p === "/admin/act" && method === "POST") {
    const ab = await readBody(request);
    const flash = await adminAction(env, ab);
    if (typeof flash === "string" && flash) await env.DB.prepare("INSERT INTO kv(k, v) VALUES('adm_flash', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(flash).run();
    poolDirty(); // perubahan admin langsung berlaku (cache memori dikosongkan)
    await maybeBackup(env, true); // tiap aksi admin langsung dicadangkan (jarang terjadi, jadi aman)
    const um = /^u:(\d+)$/.exec(String(ab.to || ""));
    if (um && ab.a !== "del_user") return new Response(null, { status: 303, headers: { location: "/admin/u?id=" + um[1] } });
    const to = ["#pesanan", "#user", "#pool", "#log", "#app", "#backup", "#server", "#stok", "#bonus", "#notice", "#autooff", "#daily", "#datamb", "#sigcheck", "#saran", "#musik", "#reseller"].includes(ab.to) ? ab.to : (um ? "#user" : "");
    return new Response(null, { status: 303, headers: { location: "/admin" + to } });
  }
  if (p === "/admin/chat" || p.startsWith("/admin/chat/")) return adminChatRoute(request, env, p, method, new URL(request.url));
  if (p === "/admin/u" && method === "GET") return page(await adminUserPage(env, parseInt(new URL(request.url).searchParams.get("id"), 10) || 0));
  if (p === "/admin" && method === "GET") return page(await adminDashboard(env));
  return json({ error: "not_found" }, 404);
}

// catatan pembelian / penambahan VIP: dipakai untuk memilih penerima bonus ("yang beli kemarin", dll.)
async function vipLog(env, uid, ts, ms, src) {
  try { await env.DB.prepare("INSERT INTO vip_log(user_id, ts, ms, src) VALUES(?,?,?,?)").bind(uid, ts, ms, src).run(); } catch {}
}
// Jam beli (WIB) -> waktu epoch. Terima "14.23" atau "14:23"; tanggal "YYYY-MM-DD", kosong = hari ini (WIB).
function parseBuyTime(b) {
  const m = /^\s*(\d{1,2})\s*[.:]\s*(\d{2})\s*$/.exec(String(b.buy_time || ""));
  if (!m) return null;
  const hh = parseInt(m[1], 10), mi = parseInt(m[2], 10);
  if (hh > 23 || mi > 59) return null;
  const wib = new Date(Date.now() + 7 * 3600000);
  let y = wib.getUTCFullYear(), mo = wib.getUTCMonth(), d = wib.getUTCDate();
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(b.buy_date || ""));
  if (dm) { y = parseInt(dm[1], 10); mo = parseInt(dm[2], 10) - 1; d = parseInt(dm[3], 10); }
  return Date.UTC(y, mo, d, hh, mi) - 7 * 3600000;
}
async function adminAction(env, b) {
  const id = parseInt(b.id, 10) || 0;
  switch (b.a) {
    case "user_add": {
      const username = normUser(b.username);
      const pw = String(b.pw || "");
      if (!USER_RE.test(username) || pw.length < 8 || pw.length > 100) return;
      const days = Math.max(0, Math.min(3650, parseInt(b.days, 10) || 0));
      const hours = Math.max(0, Math.min(87600, parseInt(b.hours, 10) || 0));
      const addMs = days * 86400000 + hours * 3600000;
      const buyAt = addMs > 0 ? parseBuyTime(b) : null;
      if (await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(username).first()) return;
      const now = Date.now();
      await env.DB.prepare("INSERT INTO users(username, pass, contact, vip_until, created) VALUES(?,?,?,?,?)")
        .bind(username, await hashPassword(pw), String(b.contact || "").trim().slice(0, 80), (buyAt !== null ? buyAt + addMs : addMs > 0 ? now + addMs : 0), now).run();
      if (addMs > 0) {
        const nu = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
        if (nu) await vipLog(env, nu.id, buyAt !== null ? buyAt : now, addMs, "admin");
      }
      break;
    }
    case "vip_set": {
      // VIP = jam beli + lama paket (menggantikan masa aktif yang ada)
      const buyAt = parseBuyTime(b);
      const days = Math.max(0, Math.min(3650, parseInt(b.days, 10) || 0));
      const hours = Math.max(0, Math.min(87600, parseInt(b.hours, 10) || 0));
      const total = days * 86400000 + hours * 3600000;
      if (buyAt === null || !total) return;
      await env.DB.prepare("UPDATE users SET vip_until = ? WHERE id = ?").bind(buyAt + total, id).run();
      await vipLog(env, id, buyAt, total, "admin");
      break;
    }
    case "vip_add": {
      const days = Math.max(-3650, Math.min(3650, parseInt(b.days, 10) || 0));
      const hours = Math.max(-87600, Math.min(87600, parseInt(b.hours, 10) || 0));
      const delta = days * 86400000 + hours * 3600000; // hari dan jam boleh dipakai bersamaan
      if (!delta) return;
      const u = await env.DB.prepare("SELECT vip_until FROM users WHERE id = ?").bind(id).first();
      if (!u) return;
      const base = Math.max(u.vip_until, Date.now());
      const next = delta >= 0 ? base + delta : Math.max(0, u.vip_until + delta);
      await env.DB.prepare("UPDATE users SET vip_until = ? WHERE id = ?").bind(next, id).run();
      if (delta > 0) await vipLog(env, id, Date.now(), delta, "admin");
      break;
    }
    case "order_paid": {
      await markOrderPaid(env, id, false);
      break;
    }
    case "app_update": {
      const set = async (k, v) => { await env.DB.prepare("INSERT INTO kv(k, v) VALUES(?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, v).run(); };
      await set("app_code", String(parseInt(b.code, 10) || 0));
      await set("app_name", String(b.name || "").slice(0, 40));
      await set("app_notes", String(b.notes || "").slice(0, 400));
      const u = String(b.url || "").trim();
      await set("app_url", /^https:\/\//i.test(u) ? u.slice(0, 600) : "");
      if (!u) { await set("app_url_chk", ""); return "Update disimpan tanpa link: app tidak menampilkan tombol Update."; }
      const chk = await checkApkLink(env, u);
      await set("app_url_chk", JSON.stringify({ ok: chk.ok, msg: chk.msg, t: Date.now() }));
      return (chk.ok ? "✓ " : chk.ok === false ? "✗ " : "⚠ ") + "Update v" + (String(b.name || "").slice(0, 40) || String(parseInt(b.code, 10) || 0)) + " disimpan. " + chk.msg;
    }
    case "app_check": {
      const u = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_url'").first())?.v || "";
      if (!u) return "Belum ada link update.";
      const chk = await checkApkLink(env, u);
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_url_chk', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify({ ok: chk.ok, msg: chk.msg, t: Date.now() })).run();
      return (chk.ok ? "✓ " : chk.ok === false ? "✗ " : "⚠ ") + chk.msg;
    }
    case "app_update_noop": {
      break;
    }
    case "servers_set":
    case "servers_add":
    case "servers_main":
    case "servers_del": {
      let list = [];
      try { list = cleanServers(JSON.parse((await env.DB.prepare("SELECT v FROM kv WHERE k = 'app_servers'").first())?.v || "[]").join("\n")); } catch {}
      if (b.a === "servers_set") list = cleanServers(b.servers);
      if (b.a === "servers_add") {
        const add = cleanServers(b.url)[0];
        if (add) { list = list.filter((x) => x !== add); if (b.main) list.unshift(add); else list.push(add); }
      }
      if (b.a === "servers_main" && id >= 0 && id < list.length) list.unshift(...list.splice(id, 1));
      if (b.a === "servers_del" && id >= 0 && id < list.length) list.splice(id, 1);
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_servers', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(cleanServers(list.join("\n")))).run();
      break;
    }
    case "notice_set": {
      const text = String(b.text || "").replace(/\r/g, "").trim().slice(0, 800);
      if (text) await env.DB.batch([
        env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_notice', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(text),
        env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_notice_t', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(Date.now())),
      ]);
      else await env.DB.prepare("DELETE FROM kv WHERE k IN ('app_notice', 'app_notice_t')").run();
      noticeCache = { t: 0, v: null };
      break;
    }
    case "promo_save": {
      const n = (v) => Math.max(0, Number(String(v || "").replace(/[^0-9.]/g, "")) || 0);
      const dur = (nv, uv) => Math.round(n(nv) * (uv === "d" ? DAY_MS : 3600000));
      const wib = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(v || "")); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - 7 * 3600000 : 0; };
      const prices = {}, bonus = {};
      for (const pl of getPlans(env, { noPromo: true })) {
        const k = String(pl.days);
        const pp = Math.round(n(b["pp_" + k]));
        if (pp > 0) { if (pp >= pl.base) return "Harga promo " + pl.label + " harus lebih murah dari harga normal (Rp " + fmtRp(pl.base) + ")."; if (pp < 1000) return "Harga promo minimal Rp 1.000."; prices[k] = pp; }
        const bm = dur(b["pb_" + k], b["pu_" + k]);
        if (bm > 0) bonus[k] = bm;
      }
      const pr = promoParse(JSON.stringify({ on: b.on === "1", title: String(b.title || "").trim(), pct: Math.round(n(b.pct)), bonus_all: dur(b.ball_n, b.ball_u), prices, bonus, start: wib(b.start), end: wib(b.end) }));
      if (n(b.pct) > 90) return "Diskon maksimal 90%.";
      if (pr.end && pr.start && pr.end <= pr.start) return "Waktu selesai harus setelah waktu mulai.";
      if (pr.on && !pr.pct && !pr.bonus_all && !Object.keys(prices).length && !Object.keys(bonus).length) return "Isi minimal satu: diskon %, harga promo, atau bonus.";
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('promo', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(pr)).run();
      promoCache = { t: 0, v: null }; env._promo = pr;
      if (!pr.on) return "Promo disimpan tapi belum aktif (centang \"Promo aktif\" untuk menyalakan).";
      if (pr.end && pr.end <= Date.now()) return "Promo disimpan, tapi waktu selesainya sudah lewat, jadi tidak tampil ke pembeli.";
      return pr.start > Date.now() ? "Promo dijadwalkan mulai " + fmtDate(pr.start) + "." : "Promo aktif sekarang" + (pr.end ? " sampai " + fmtDate(pr.end) : "") + ". Harga & bonus baru langsung dipakai di web dan pesanan baru.";
    }
    case "promo_off": {
      const pr = await loadPromo(env);
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('promo', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify({ ...pr, on: false })).run();
      promoCache = { t: 0, v: null }; env._promo = { ...pr, on: false };
      return "Promo dimatikan. Harga kembali normal untuk pesanan baru (pesanan yang sudah dibuat tetap memakai harga & bonus promonya).";
    }
    case "music_on": {
      const m = await loadMusic(env);
      m.on = b.on === "1";
      if (m.on && !m.tracks.length) return "Belum ada lagu. Unggah minimal satu lagu dulu.";
      await saveMusic(env, m);
      return m.on ? "Musik aktif. " + m.tracks.length + " lagu langsung bisa diputar di aplikasi." : "Musik dimatikan. Pemutar disembunyikan di aplikasi.";
    }
    case "music_del": {
      const id = String(b.id || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 16);
      const m = await loadMusic(env);
      const t = m.tracks.find((x) => x.id === id);
      m.tracks = m.tracks.filter((x) => x.id !== id);
      if (!m.tracks.length) m.on = false;
      await saveMusic(env, m);
      await env.DB.prepare("DELETE FROM music_parts WHERE id = ?").bind(id).run();
      return t ? "Lagu \"" + t.t + "\" dihapus." : "Lagu dihapus.";
    }
    case "tutor_del": {
      const id = String(b.id || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 16);
      const m = await loadTutor(env);
      const t = m.items.find((x) => x.id === id);
      m.items = m.items.filter((x) => x.id !== id);
      await saveTutor(env, m);
      await env.DB.prepare("DELETE FROM music_parts WHERE id = ?").bind(id).run();
      return t ? "Video \"" + t.t + "\" dihapus." : "Video dihapus.";
    }
    case "daily_set": {
      const m = Math.max(0, Math.min(100000, parseInt(b.lim, 10) || 0));
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_daily_limit', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(m)).run();
      dailyLimCache = { t: 0, v: m };
      return m ? "Batas cari/sambung harian: " + m + "x per user." : "Batas cari/sambung harian dimatikan (tanpa batas).";
    }
    case "daily_reset": {
      await env.DB.prepare("DELETE FROM daily WHERE user_id = ? AND day = ?").bind(id, dayKey(Date.now())).run();
      return "Jatah cari/sambung hari ini untuk user itu sudah direset.";
    }
    case "datamb_set": {
      // batas pemakaian data harian GLOBAL (MB). 0 = tanpa batas. Bisa pakai GB di form (dikali 1024).
      const unit = String(b.unit || "mb").toLowerCase();
      let m = Math.max(0, Math.min(1024 * 1024, parseInt(b.lim, 10) || 0));
      if (unit === "gb") m = Math.min(1024 * 1024, m * 1024);
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_daily_mb', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(m)).run();
      dataMbCache = { t: 0, v: m };
      return m ? "Batas data harian global: " + fmtBytes(m * 1048576) + " per user." : "Batas data harian global dimatikan (tanpa batas).";
    }
    case "usermb_set": {
      // batas data harian KHUSUS user ini (MB). 0 = ikut batas global.
      const unit = String(b.unit || "mb").toLowerCase();
      let m = Math.max(0, Math.min(1024 * 1024, parseInt(b.lim, 10) || 0));
      if (unit === "gb") m = Math.min(1024 * 1024, m * 1024);
      await env.DB.prepare("UPDATE users SET day_mb = ? WHERE id = ?").bind(m, id).run();
      authCache.clear();
      return m ? "Batas data harian user ini: " + fmtBytes(m * 1048576) + "." : "Batas data khusus user ini dimatikan (ikut batas global).";
    }
    case "usage_reset": {
      await env.DB.prepare("DELETE FROM usage_daily WHERE user_id = ? AND day = ?").bind(id, dayKey(Date.now())).run();
      return "Pemakaian data hari ini untuk user itu sudah direset.";
    }
    case "rs_rate": {
      const hour = Math.max(0, Math.min(100000000, parseInt(b.hour, 10) || 0));
      const day = Math.max(0, Math.min(100000000, parseInt(b.day, 10) || 0));
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('rs_rate_hour', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(hour)).run();
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('rs_rate_day', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(day)).run();
      return "Harga reseller: Rp " + fmtRp(hour) + "/jam, Rp " + fmtRp(day) + "/hari.";
    }
    case "rs_add": {
      const username = normUser(b.username); const pw = String(b.pw || "");
      if (!username || pw.length < 8 || pw.length > 100) return "Username/password tidak valid (password minimal 8).";
      if (await env.DB.prepare("SELECT id FROM resellers WHERE username = ? COLLATE NOCASE").bind(username).first()) return "Username reseller sudah dipakai.";
      await env.DB.prepare("INSERT INTO resellers(username, pass, saldo, created) VALUES(?,?,0,?)").bind(username, await hashPassword(pw), Date.now()).run();
      return "Reseller " + username + " ditambahkan. Login di /reseller.";
    }
    case "rs_saldo": {
      const amt = Math.round(parseInt(b.amount, 10) || 0);
      if (!amt) return "Isi nominal (boleh minus untuk mengurangi).";
      const r = await env.DB.prepare("UPDATE resellers SET saldo = MAX(0, saldo + ?) WHERE id = ? RETURNING saldo, username").bind(amt, id).first();
      if (!r) return "Reseller tidak ditemukan.";
      await rsTxLog(env, id, amt >= 0 ? "topup" : "potong", amt, r.saldo, "penyesuaian admin");
      return "Saldo " + r.username + " sekarang Rp " + fmtRp(r.saldo) + ".";
    }
    case "rs_ban": {
      const r = await env.DB.prepare("UPDATE resellers SET banned = 1 - banned WHERE id = ? RETURNING banned, username").bind(id).first();
      if (!r) return "Reseller tidak ditemukan.";
      return r.username + (r.banned ? " diblokir." : " diaktifkan kembali.");
    }
    case "sig_official": {
      const sg = String(b.sig || "").replace(/[^a-f0-9]/gi, "").toLowerCase();
      if (!/^[a-f0-9]{64}$/.test(sg)) return "Sidik jari tidak valid.";
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_sig', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(sg).run();
      return "Sidik jari resmi diset. Mulai sekarang hanya APK dengan sidik jari ini yang diterima (kalau anti-tiru aktif).";
    }
    case "sig_reset": {
      await env.DB.prepare("DELETE FROM kv WHERE k = 'app_sig'").run();
      return "Sidik jari resmi dikembalikan ke bawaan aplikasi.";
    }
    case "suggest_del": {
      await env.DB.prepare("DELETE FROM suggestions WHERE id = ?").bind(parseInt(b.id, 10) || 0).run();
      return "Saran dihapus.";
    }
    case "sigcheck_set": {
      const on = b.on === "1" ? "1" : "0";
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_sigcheck', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(on).run();
      return on === "1"
        ? "Anti-tiru AKTIF. Login hanya diterima dari APK resmi (v8.07 ke atas). Pastikan semua pembeli sudah update ke v8.07+ dulu, kalau belum mereka akan ikut tertolak sampai update."
        : "Anti-tiru dimatikan. Semua APK bisa login lagi.";
    }
    case "sigstrict_set": {
      const on = b.on === "1" ? "1" : "0";
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_sigstrict', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(on).run();
      return on === "1"
        ? "Mode ketat AKTIF. APK lama tanpa sidik jari ikut ditolak. Nyalakan hanya kalau SEMUA pembeli sudah update ke versi terbaru."
        : "Mode ketat dimatikan. APK lama (tanpa sidik jari) tetap boleh masuk; hanya APK dengan sidik jari SALAH (crack re-sign) yang ditolak.";
    }
    case "autooff_set": {
      const m = Math.max(0, Math.min(1440, parseInt(b.min, 10) || 0));
      await env.DB.prepare("INSERT INTO kv(k, v) VALUES('app_autooff', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(m)).run();
      autoOffCache = { t: 0, v: m };
      break;
    }
    case "di_token": {
      const t = String(b.token || "").replace(/^bearer\s+/i, "").trim().slice(0, 600);
      const set = async (k, v) => { await env.DB.prepare("INSERT INTO kv(k, v) VALUES(?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, v).run(); };
      await set("di_token", /^[A-Za-z0-9._|\-]+$/.test(t) ? t : "");
      await set("di_token_bad", "0");
      diCache.clear();
      break;
    }
    case "bonus_add":
      return await bonusCreate(env, b);
    case "bonus_stop":
      await env.DB.prepare("UPDATE bonus SET active = 1 - active WHERE id = ?").bind(id).run();
      break;
    case "bonus_del":
      await env.DB.batch([env.DB.prepare("DELETE FROM bonus_user WHERE bonus_id = ?").bind(id), env.DB.prepare("DELETE FROM bonus WHERE id = ?").bind(id)]);
      break;
    case "order_cancel":
      await env.DB.prepare("UPDATE orders SET status = 'cancel' WHERE id = ? AND status = 'pending'").bind(id).run();
      break;
    case "set_email": {
      const em = normEmail(b.email);
      if (!em) return;
      await env.DB.prepare("DELETE FROM emails WHERE user_id = ?").bind(id).run();
      try { await env.DB.prepare("INSERT INTO emails(user_id, email, ekey) VALUES(?,?,?)").bind(id, em.email, em.key).run(); } catch {}
      break;
    }
    case "vip_off":
      await env.DB.prepare("UPDATE users SET vip_until = 0 WHERE id = ?").bind(id).run();
      await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
      break;
    case "reset_device": {
      // lepas ikatan HP + keluarkan semua sesi: HP berikutnya yang login akan jadi HP terikat
      await env.DB.prepare("UPDATE users SET device = '', dname = '' WHERE id = ?").bind(id).run();
      await env.DB.prepare("UPDATE sessions SET revoked = 'kick' WHERE user_id = ?").bind(id).run();
      await devLog(env, id, "", "", "", "admin: reset HP");
      break;
    }
    case "kick_dev":
    case "block_dev": {
      // kick  = keluarkan HP itu (wajib login ulang pakai password) + lepas ikatan HP, jadi pemilik bisa pindah HP
      // block = kick + HP itu tidak bisa login lagi sampai dibuka blokirnya
      const dev = String(b.dev || "").slice(0, 64);
      const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
      if (!u) break;
      if (dev) {
        if (b.a === "block_dev") {
          const bl = blockedList(u).filter((x) => x !== dev);
          bl.unshift(dev);
          await env.DB.prepare("UPDATE users SET blocked_dev = ? WHERE id = ?").bind(bl.slice(0, 20).join(","), id).run();
        } else {
          const kl = kickedList(u).filter((x) => x !== dev);
          kl.unshift(dev);
          await env.DB.prepare("UPDATE users SET kicked_dev = ? WHERE id = ?").bind(kl.slice(0, 20).join(","), id).run();
        }
        await env.DB.prepare("UPDATE sessions SET revoked = ? WHERE user_id = ? AND device = ?").bind(b.a === "block_dev" ? "block" : "kick", id, dev).run();
        if (u.device === dev) await env.DB.prepare("UPDATE users SET device = '', dname = '' WHERE id = ?").bind(id).run();
      } else {
        await env.DB.prepare("UPDATE sessions SET revoked = 'kick' WHERE user_id = ?").bind(id).run();
      }
      await devLog(env, id, dev, String(b.dname || "").slice(0, 60), "", b.a === "block_dev" ? "admin: blokir HP" : "admin: kick");
      break;
    }
    case "unblock_dev": {
      const dev = String(b.dev || "").slice(0, 64);
      const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
      if (!u) break;
      await env.DB.prepare("UPDATE users SET blocked_dev = ? WHERE id = ?").bind(blockedList(u).filter((x) => x !== dev).join(","), id).run();
      await devLog(env, id, dev, "", "", "admin: buka blokir");
      break;
    }
    case "ban":
      await env.DB.prepare("UPDATE users SET banned = 1 WHERE id = ?").bind(id).run();
      await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
      break;
    case "unban":
      await env.DB.prepare("UPDATE users SET banned = 0 WHERE id = ?").bind(id).run();
      break;
    case "reset_pw": {
      const pw = String(b.pw || "");
      if (pw.length >= 8) {
        await env.DB.prepare("UPDATE users SET pass = ?, fails = 0, locked_until = 0 WHERE id = ?").bind(await hashPassword(pw), id).run();
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
      }
      break;
    }
    case "del_user":
      await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
      try { await env.DB.prepare("DELETE FROM devlog WHERE user_id = ?").bind(id).run(); } catch {}
      try { await env.DB.prepare("DELETE FROM chat_msgs WHERE user_id = ?").bind(id).run(); await env.DB.prepare("DELETE FROM chat_files WHERE user_id = ?").bind(id).run(); } catch {}
      try { await env.DB.prepare("DELETE FROM gauth WHERE user_id = ?").bind(id).run(); await env.DB.prepare("DELETE FROM bonus_user WHERE user_id = ?").bind(id).run(); await env.DB.prepare("DELETE FROM emails WHERE user_id = ?").bind(id).run(); } catch {}
      await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(id).run();
      break;
    case "pool_add": {
      const port = parseInt(b.port, 10);
      if (!b.host || !b.login || !b.pw || !(port > 0 && port < 65536)) return;
      await env.DB.prepare("INSERT INTO pool(label, kind, host, port, login, pw, style, tag_asn, tag_cc) VALUES(?,?,?,?,?,?,?,?,?)")
        .bind(String(b.label || b.host).slice(0, 40), b.kind === "dc" ? "dc" : "resi", String(b.host).trim(), port,
          String(b.login).trim(), String(b.pw).trim(), b.style === "plain" ? "plain" : b.style === "ox" ? "ox" : "di",
          String(b.tag_asn || "").replace(/[^0-9]/g, ""), String(b.tag_cc || "").toLowerCase().replace(/[^a-z]/g, "").slice(0, 2)).run();
      break;
    }
    case "pool_toggle":
      await env.DB.prepare("UPDATE pool SET enabled = 1 - enabled, fails = 0 WHERE id = ?").bind(id).run();
      break;
    case "pool_del":
      await env.DB.prepare("DELETE FROM pool WHERE id = ?").bind(id).run();
      break;
  }
}

// ---------- chat pembeli <-> admin (teks + foto) ----------

const CHAT_MAX_TEXT = 2000;
const CHAT_MAX_IMG = 900000; // panjang data URL (base64) maks ~650 KB gambar; foto dikecilkan di HP dulu
function chatRow(m) {
  return { id: m.id, a: m.from_admin ? 1 : 0, t: m.body || "", f: m.file_id || 0, ts: m.ts };
}
async function chatSave(env, uid, fromAdmin, b) {
  const text = String(b.text || "").replace(/\r/g, "").trim().slice(0, CHAT_MAX_TEXT);
  const img = String(b.img || "");
  let fileId = 0;
  if (img) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(img);
    if (!m) return { error: "Format foto tidak didukung." };
    if (img.length > CHAT_MAX_IMG) return { error: "Foto terlalu besar." };
    const r = await env.DB.prepare("INSERT INTO chat_files(user_id, mime, data, ts) VALUES(?,?,?,?) RETURNING id").bind(uid, m[1], m[2], Date.now()).first();
    fileId = r ? r.id : 0;
  }
  if (!text && !fileId) return { error: "Pesan kosong." };
  const now = Date.now();
  // hemat database: foto chat lebih tua dari 60 hari dihapus (sesekali saja)
  if (Math.random() < 0.05) { try { await env.DB.prepare("DELETE FROM chat_files WHERE ts < ?").bind(now - 60 * 86400000).run(); } catch {} }
  await env.DB.prepare("INSERT INTO chat_msgs(user_id, from_admin, body, file_id, ts, read_user, read_admin) VALUES(?,?,?,?,?,?,?)")
    .bind(uid, fromAdmin ? 1 : 0, text, fileId, now, fromAdmin ? 0 : 1, fromAdmin ? 1 : 0).run();
  return { ok: true };
}
async function chatFetch(env, uid, after, markFor) {
  const rows = (await env.DB.prepare("SELECT * FROM chat_msgs WHERE user_id = ? AND id > ? ORDER BY id ASC LIMIT 200").bind(uid, after).all()).results || [];
  if (rows.length && markFor === "user") await env.DB.prepare("UPDATE chat_msgs SET read_user = 1 WHERE user_id = ? AND from_admin = 1 AND read_user = 0").bind(uid).run();
  if (rows.length && markFor === "admin") await env.DB.prepare("UPDATE chat_msgs SET read_admin = 1 WHERE user_id = ? AND from_admin = 0 AND read_admin = 0").bind(uid).run();
  return rows.map(chatRow);
}
async function chatImg(env, id, uid) {
  const f = await env.DB.prepare("SELECT * FROM chat_files WHERE id = ?").bind(id).first();
  if (!f || (uid !== null && f.user_id !== uid)) return new Response("not found", { status: 404 });
  return new Response(unb64(f.data), { headers: { "content-type": f.mime, "cache-control": "private, max-age=86400" } });
}
async function chatUnreadUser(env, uid) {
  try { return (await env.DB.prepare("SELECT COUNT(*) AS n FROM chat_msgs WHERE user_id = ? AND from_admin = 1 AND read_user = 0").bind(uid).first())?.n || 0; } catch { return 0; }
}
async function chatUnreadAdmin(env) {
  try { return (await env.DB.prepare("SELECT COUNT(*) AS n FROM chat_msgs WHERE from_admin = 0 AND read_admin = 0").first())?.n || 0; } catch { return 0; }
}
const sameOriginJson = (request) => (request.headers.get("content-type") || "").includes("application/json");

// tampilan percakapan + kirim teks/foto (dipakai halaman pembeli & admin)
function chatBox(cfg) {
  const head = `<div class="chead">${cfg.back ? `<a class="cback" href="${cfg.back}" aria-label="Kembali">&#8592;</a>` : ""}${cfg.close ? `<button type="button" class="cback" id="cclose" aria-label="Tutup">&#10005;</button>` : ""}
    <div class="cav">${cfg.admin ? esc((cfg.name || "?").slice(0, 1).toUpperCase()) : '<img src="/logo.png" alt="">'}</div>
    <div class="cwho"><b>${cfg.admin ? esc(cfg.name || "") : "Admin Proxy Pidz"}</b><span class="mut">${cfg.admin ? esc(cfg.sub || "") : '<i class="dot"></i>Biasanya membalas dalam beberapa menit'}</span></div>${cfg.extra || ""}</div>`;
  return `<div class="chat${cfg.full ? " full" : ""}" id="chat">${head}<div class="cmsgs" id="cmsgs"><div class="mut cempty">Memuat pesan...</div></div>
  <div class="cprev" id="cprev" hidden><img id="cprevimg" alt=""><span class="mut">Foto siap dikirim</span><button type="button" id="cprevx" class="s n">Batal</button></div>
  <div class="cerr" id="cerr"></div>
  <form class="cform" id="cform" autocomplete="off">
    <label class="cpic" title="Kirim foto"><input type="file" id="cfile" accept="image/*" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/></svg></label>
    <textarea id="ctext" rows="1" maxlength="${CHAT_MAX_TEXT}" placeholder="Tulis pesan...">${esc(cfg.draft || "")}</textarea>
    <button id="csend" class="csend" aria-label="Kirim"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10.1 15 12 3.4 13.9z"/></svg></button>
  </form></div>
<script>
(function(){
  var CFG=${JSON.stringify({ admin: !!cfg.admin, name: cfg.name || "", poll: cfg.poll, send: cfg.send, img: cfg.img, empty: cfg.empty, every: cfg.every || 5000 })};
  var box=document.getElementById('cmsgs'),form=document.getElementById('cform'),ta=document.getElementById('ctext'),fi=document.getElementById('cfile');
  var prev=document.getElementById('cprev'),prevImg=document.getElementById('cprevimg'),err=document.getElementById('cerr'),btn=document.getElementById('csend');
  var last=0,img='',busy=false,first=true,lastDay='';
  var cl=document.getElementById('cclose');if(cl)cl.onclick=function(){try{parent.postMessage('pp-chat-close','*')}catch(e){}};
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function p2(n){return(n<10?'0':'')+n}
  function tm(ts){var d=new Date(ts);return p2(d.getHours())+'.'+p2(d.getMinutes())}
  function dayLabel(ts){var d=new Date(ts),t=new Date(),y=new Date(Date.now()-864e5);if(d.toDateString()===t.toDateString())return'Hari ini';if(d.toDateString()===y.toDateString())return'Kemarin';var b=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];return d.getDate()+' '+b[d.getMonth()]+' '+d.getFullYear()}
  function linkify(s){return s.replace(/(https?:\\/\\/[^\\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')}
  function add(list){
    if(!list.length)return;
    var e=box.querySelector('.cempty');if(e)e.remove();
    var atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<90;
    list.forEach(function(m){
      if(m.id<=last)return;last=m.id;
      var dl=dayLabel(m.ts);if(dl!==lastDay){lastDay=dl;var s=document.createElement('div');s.className='cday';s.innerHTML='<span>'+dl+'</span>';box.appendChild(s)}
      var mine=(m.a===1)===CFG.admin;
      var d=document.createElement('div');d.className='cm '+(mine?'me':'them');
      var h='';
      if(m.f)h+='<a href="'+CFG.img+m.f+'" target="_blank"><img class="cimg" loading="lazy" src="'+CFG.img+m.f+'" alt="foto"></a>';
      if(m.t)h+='<div class="ct">'+linkify(esc(m.t)).replace(/\\n/g,'<br>')+'</div>';
      h+='<div class="cts">'+tm(m.ts)+(mine?' <span class="ck">&#10003;&#10003;</span>':'')+'</div>';
      d.innerHTML=h;box.appendChild(d);
    });
    if(atBottom||first){box.scrollTop=box.scrollHeight;box.querySelectorAll('img.cimg').forEach(function(i){i.onload=function(){box.scrollTop=box.scrollHeight}})}
    first=false;
  }
  function poll(){
    fetch(CFG.poll+(CFG.poll.indexOf('?')>=0?'&':'?')+'after='+last,{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      if(j&&j.msgs){if(first&&!j.msgs.length){box.innerHTML='<div class="mut cempty">'+esc(CFG.empty)+'</div>';first=false}add(j.msgs)}
    }).catch(function(){});
  }
  // kecilkan foto di HP: sisi terpanjang 1280px, JPEG kualitas 0.72
  fi.addEventListener('change',function(){
    var f=fi.files&&fi.files[0];if(!f)return;err.textContent='';
    var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){
      var max=1280,w=im.width,h=im.height,s=Math.min(1,max/Math.max(w,h));
      var c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      var q=0.72,out=c.toDataURL('image/jpeg',q);
      while(out.length>${CHAT_MAX_IMG}&&q>0.3){q-=0.12;out=c.toDataURL('image/jpeg',q)}
      if(out.length>${CHAT_MAX_IMG}){err.textContent='Foto terlalu besar.';return}
      img=out;prevImg.src=out;prev.hidden=false;
    };im.onerror=function(){err.textContent='File bukan gambar.'};im.src=rd.result};rd.readAsDataURL(f);
    fi.value='';
  });
  document.getElementById('cprevx').onclick=function(){img='';prev.hidden=true};
  ta.addEventListener('input',function(){ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,140)+'px'});
  if(ta.value){ta.style.height=Math.min(ta.scrollHeight,140)+'px';ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}
  ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>700){e.preventDefault();form.requestSubmit()}});
  form.addEventListener('submit',function(e){
    e.preventDefault();if(busy)return;
    var t=ta.value.trim();if(!t&&!img)return;
    busy=true;btn.disabled=true;err.textContent='';
    fetch(CFG.send,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({text:t,img:img})})
      .then(function(r){return r.json()}).then(function(j){
        if(j&&j.ok){ta.value='';ta.style.height='auto';img='';prev.hidden=true;poll()}else{err.textContent=(j&&j.error)||'Gagal mengirim.'}
      }).catch(function(){err.textContent='Gagal mengirim. Cek internet.'})
      .finally(function(){busy=false;btn.disabled=false;ta.focus()});
  });
  poll();setInterval(function(){if(!document.hidden)poll()},CFG.every);
})();
</script>`;
}

// tombol chat ngambang (beranda & akun): angka merah = balasan admin belum dibaca; ditekan -> jendela chat di atas halaman
function chatFab(user, unread) {
  if (!user) return `<a class="cfab" href="/masuk" aria-label="Chat admin" title="Login untuk chat admin"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4 22l4.6-2.2c1.1.3 2.2.5 3.4.5 5.5 0 10-3.9 10-8.6S17.5 3 12 3z"/></svg></a>`;
  return `<button type="button" class="cfab" id="cfab" aria-label="Chat admin"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4 22l4.6-2.2c1.1.3 2.2.5 3.4.5 5.5 0 10-3.9 10-8.6S17.5 3 12 3z"/></svg><i id="cfabn"${unread ? "" : " hidden"}>${unread || ""}</i></button>
  <div class="ctip" id="ctip"${unread ? "" : " hidden"}>${unread ? "Ada balasan dari admin" : "Butuh bantuan? Chat admin di sini"}<button type="button" id="ctipx" aria-label="Tutup">&#10005;</button></div>
  <div class="cpanel" id="cpanel" hidden><iframe id="cframe" title="Chat admin"></iframe></div>
  <script>
  (function(){
    var fab=document.getElementById('cfab'),n=document.getElementById('cfabn'),pn=document.getElementById('cpanel'),fr=document.getElementById('cframe'),tip=document.getElementById('ctip');
    var open=false;
    function setN(k){if(k>0){n.textContent=k>9?'9+':k;n.hidden=false}else{n.hidden=true}}
    function toggle(v){open=v;pn.hidden=!v;fab.classList.toggle('on',v);tip.hidden=true;document.body.classList.toggle('chatopen',v&&window.innerWidth<700);
      if(v){if(!fr.src)fr.src='/chat?embed=1';setN(0)}}
    fab.onclick=function(){toggle(!open)};
    document.getElementById('ctipx').onclick=function(e){e.stopPropagation();tip.hidden=true};
    tip.onclick=function(){toggle(true)};
    window.addEventListener('message',function(e){if(e.data==='pp-chat-close')toggle(false)});
    try{if(!${unread ? "true" : "false"}&&!sessionStorage.getItem('pp_tip')){sessionStorage.setItem('pp_tip','1');setTimeout(function(){if(!open)tip.hidden=false},2500);setTimeout(function(){tip.hidden=true},10000)}}catch(e){}
    setInterval(function(){if(open||document.hidden)return;fetch('/chat/unread',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.json()}).then(function(j){if(j&&j.n>0){setN(j.n);tip.textContent='';tip.hidden=true}}).catch(function(){})},30000);
  })();
  </script>`;
}

async function webChatRoute(request, env, p, method, url) {
  const wu = await webUser(request, env);
  if (p === "/chat/img") {
    if (!wu) return new Response("login", { status: 401 });
    return chatImg(env, parseInt(url.searchParams.get("id"), 10) || 0, wu.id);
  }
  if (!wu) return p === "/chat" ? goLogin("") : json({ error: "Login dulu." }, 401);
  if (p === "/chat/poll") return json({ msgs: await chatFetch(env, wu.id, parseInt(url.searchParams.get("after"), 10) || 0, "user") });
  if (p === "/chat/unread") return json({ n: await chatUnreadUser(env, wu.id) });
  if (p === "/chat/send" && method === "POST") {
    if (!sameOriginJson(request)) return json({ error: "bad" }, 400);
    if (!(await rateHit(env, "chat:" + wu.id, 40, 10 * 60 * 1000))) return json({ error: "Terlalu banyak pesan. Tunggu sebentar." }, 429);
    const r = await chatSave(env, wu.id, false, await readBody(request));
    return json(r, r.ok ? 200 : 400);
  }
  if (p === "/chat") {
    const draft = String(url.searchParams.get("pesan") || "").replace(/[\u0000-\u001f]/g, " ").slice(0, 400); // pesan terisi dari tombol "Pembayaran macet?"
    const box = { draft, admin: false, poll: "/chat/poll", send: "/chat/send", img: "/chat/img?id=", empty: "Belum ada pesan. Tulis pertanyaanmu di bawah, admin akan membalas di sini.", every: 5000, full: true };
    if (url.searchParams.get("embed")) {
      // dibuka di jendela chat ngambang (iframe)
      return page(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chat admin</title><style>${CHAT_EMBED_BASE}</style><style>${CHAT_CSS}</style></head><body class="cembed">${chatBox({ ...box, close: true })}</body></html>`);
    }
    return page(layout("Chat admin - Proxy Pidz", `<section class="chatwrap page">${chatBox({ ...box, back: "/akun" })}</section>`, ""));
  }
  return json({ error: "not_found" }, 404);
}

async function adminChatList(env) {
  const rows = (await env.DB.prepare(`SELECT m.user_id, u.username, MAX(m.id) AS last_id, MAX(m.ts) AS last_ts,
      SUM(CASE WHEN m.from_admin = 0 AND m.read_admin = 0 THEN 1 ELSE 0 END) AS unread
    FROM chat_msgs m JOIN users u ON u.id = m.user_id GROUP BY m.user_id ORDER BY last_id DESC LIMIT 100`).all()).results || [];
  const lastMsgs = rows.length ? ((await env.DB.prepare(`SELECT id, body, file_id, from_admin FROM chat_msgs WHERE id IN (${rows.map(() => "?").join(",")})`).bind(...rows.map((r) => r.last_id)).all()).results || []) : [];
  const lm = Object.fromEntries(lastMsgs.map((m) => [m.id, m]));
  const list = rows.map((r) => {
    const m = lm[r.last_id] || {};
    const snip = (m.from_admin ? "Kamu: " : "") + (m.body ? m.body.slice(0, 70) : m.file_id ? "[foto]" : "");
    return `<a class="crow${r.unread ? " un" : ""}" href="/admin/chat?u=${r.user_id}"><div><b>${esc(r.username)}</b>${r.unread ? ` <span class="bdg pri">${r.unread} baru</span>` : ""}<div class="mut">${esc(snip)}</div></div><span class="mut mono">${fmtDate(r.last_ts).slice(5, 16)}</span></a>`;
  }).join("");
  return layout("Chat - Admin", `
  <header class="top"><a class="brand" href="/admin"><img class="pp" src="/logo.png" alt=""><span>PROXY PIDZ <small>ADMIN</small></span></a></header>
  <div class="uhead"><a class="l" href="/admin">&larr; Kembali ke admin</a><h1>Chat pembeli</h1><div class="mut">Halaman ini memperbarui sendiri tiap 15 detik.</div></div>
  <section class="panel">${list || '<div class="dcard mut">Belum ada chat dari pembeli.</div>'}</section>
  <script>setTimeout(function(){location.reload()},15000)</script>`);
}
async function adminChatThread(env, uid) {
  const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(uid).first();
  if (!u) return layout("Chat", `<div class="lg"><div class="card">User tidak ditemukan.</div></div>`);
  const on = u.vip_until > Date.now();
  return layout("Chat " + u.username + " - Admin", `
  <header class="top"><a class="brand" href="/admin"><img class="pp" src="/logo.png" alt=""><span>PROXY PIDZ <small>ADMIN</small></span></a></header>
  <section class="chatwrap page">${chatBox({ admin: true, name: u.username, sub: on ? "VIP aktif" : "tidak VIP", back: "/admin/chat", extra: `<a class="s btn ckel" href="/admin/u?id=${uid}">Kelola</a>`, poll: "/admin/chat/poll?u=" + uid, send: "/admin/chat/send?u=" + uid, img: "/admin/chat/img?id=", empty: "Belum ada pesan.", every: 4000, full: true })}</section>`);
}
async function adminChatRoute(request, env, p, method, url) {
  const uid = parseInt(url.searchParams.get("u"), 10) || 0;
  if (p === "/admin/chat/img") return chatImg(env, parseInt(url.searchParams.get("id"), 10) || 0, null);
  if (p === "/admin/chat/poll") return json({ msgs: await chatFetch(env, uid, parseInt(url.searchParams.get("after"), 10) || 0, "admin") });
  if (p === "/admin/chat/send" && method === "POST") {
    if (!sameOriginJson(request) || !uid) return json({ error: "bad" }, 400);
    const r = await chatSave(env, uid, true, await readBody(request));
    return json(r, r.ok ? 200 : 400);
  }
  if (p === "/admin/chat") return page(uid ? await adminChatThread(env, uid) : await adminChatList(env));
  return json({ error: "not_found" }, 404);
}

// ---------- halaman kelola satu user ----------
async function adminUserPage(env, uid) {
  const now = Date.now();
  const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(uid).first();
  const back = '<a class="l" href="/admin#user">&larr; Kembali ke daftar user</a>';
  if (!u) return layout("User tidak ada", `<div class="lg"><div class="card">User tidak ditemukan.</div><br>${back}</div>`);
  const email = (await env.DB.prepare("SELECT email FROM emails WHERE user_id = ?").bind(uid).first())?.email || "";
  let owner = null, subs = [];
  try {
    if (u.owner_id) owner = await env.DB.prepare("SELECT id, username FROM users WHERE id = ?").bind(u.owner_id).first();
    subs = (await env.DB.prepare("SELECT id, username FROM users WHERE owner_id = ? ORDER BY id").bind(uid).all()).results || [];
  } catch {}
  let sess = [], dl = [];
  try { sess = (await env.DB.prepare("SELECT device, dname, ip, created, seen, expires FROM sessions WHERE user_id = ? AND expires > ? AND (revoked IS NULL OR revoked = '') ORDER BY seen DESC").bind(uid, now).all()).results || []; } catch {}
  try { dl = (await env.DB.prepare("SELECT * FROM devlog WHERE user_id = ? ORDER BY id DESC LIMIT 25").bind(uid).all()).results || []; } catch {}
  const blocked = blockedList(u);
  const nameOf = (dev) => { const r = dl.find((x) => x.device === dev && x.dname); return r ? r.dname : ""; };
  const to = "u:" + uid;
  const A = (a, label, cls = "", extra = "") => `<form method="post" action="/admin/act" class="inl"><input type="hidden" name="a" value="${a}"><input type="hidden" name="id" value="${uid}"><input type="hidden" name="to" value="${to}">${extra}<button class="s ${cls}">${label}</button></form>`;
  const H = (n, v) => `<input type="hidden" name="${n}" value="${esc(String(v))}">`;
  const badge = (t, c) => `<span class="bdg ${c}">${t}</span>`;
  const on = u.vip_until > now;
  const left = on ? Math.ceil((u.vip_until - now) / 86400000) : 0;
  const ago = (ms) => { if (!ms) return "-"; const m = Math.round((now - ms) / 60000); return m < 1 ? "baru saja" : m < 60 ? m + " menit lalu" : m < 1440 ? Math.round(m / 60) + " jam lalu" : Math.round(m / 1440) + " hari lalu"; };
  const devLabel = (dev, dn) => `${esc(dn || "HP tanpa nama")}<div class="mut mono">${dev ? esc(dev.slice(0, 10)) + "…" : "-"}</div>`;
  const rej3 = dl.filter((x) => x.ts > now - 3 * 86400000 && String(x.what).startsWith("ditolak")).length;
  let ud = [];
  try { ud = (await env.DB.prepare("SELECT day, bytes FROM usage_daily WHERE user_id = ? ORDER BY day DESC LIMIT 14").bind(uid).all()).results || []; } catch {}
  const useTodayU = ud.find((r) => r.day === dayKey(now))?.bytes || 0;
  const use7 = ud.filter((r) => r.day >= dayKey(now - 6 * 86400000)).reduce((a, r) => a + (Number(r.bytes) || 0), 0);
  const udRows = ud.length ? ud.map((r) => `<div class="lrow"><span class="mut mono">${esc(r.day)}</span> <b>${fmtBytes(r.bytes)}</b></div>`).join("") : '<div class="lrow mut">Belum ada pemakaian tercatat (app 7.51 ke atas).</div>';

  const sessRows = sess.length ? sess.map((x) => `<div class="dcard"><div class="dtop"><div>${devLabel(x.device, x.dname)}</div>${x.device && x.device === u.device ? badge("terikat", "on") : ""}</div>
      <div class="mut">IP ${esc(x.ip || "-")} &middot; aktif ${ago(x.seen || x.created)} &middot; login ${x.created ? fmtDate(x.created) : "-"}</div>
      <div class="btnrow0">${A("kick_dev", "Kick", "n", H("dev", x.device || "") + H("dname", x.dname || ""))}${x.device ? A("block_dev", "Blokir HP ini", "r", H("dev", x.device) + H("dname", x.dname || "")) : ""}</div></div>`).join("")
    : '<div class="dcard mut">Tidak ada perangkat yang sedang login.</div>';
  const blkRows = blocked.length ? blocked.map((d) => `<div class="dcard"><div class="dtop"><div>${devLabel(d, nameOf(d))}</div>${badge("diblokir", "off")}</div>${A("unblock_dev", "Buka blokir", "n", H("dev", d))}</div>`).join("") : "";
  const offered = new Set();
  const logRows = dl.length ? dl.map((x) => {
    const canBlock = x.device && x.what === "ditolak: HP lain" && !blocked.includes(x.device) && x.device !== u.device && !offered.has(x.device);
    if (canBlock) offered.add(x.device);
    return `<div class="lrow"><span class="mut mono">${fmtDate(x.ts).slice(5, 16)}</span> ${String(x.what).startsWith("ditolak") ? badge(esc(x.what), "off") : String(x.what).startsWith("admin") ? badge(esc(x.what), "pri") : badge(esc(x.what), "on")}<div>${x.dname ? esc(x.dname) : ""}${x.device ? ` <span class="mut mono">${esc(x.device.slice(0, 8))}…</span>` : ""}${x.ip ? ` <span class="mut">${esc(x.ip)}</span>` : ""}</div>${canBlock ? A("block_dev", "Blokir HP ini", "r", H("dev", x.device) + H("dname", x.dname || "")) : ""}</div>`;
  }).join("")
    : '<div class="lrow mut">Belum ada catatan.</div>';

  return layout("Kelola " + u.username + " - Admin", `
  <header class="top"><a class="brand" href="/admin"><img class="pp" src="/logo.png" alt=""><span>PROXY PIDZ <small>ADMIN</small></span></a></header>
  <div class="uhead">${back}<h1>${esc(u.username)} ${on ? badge("VIP", "on") : badge("off", "off")}${u.banned ? " " + badge("ban", "off") : ""}</h1>
    <div class="mut">${esc(email || "tanpa email")} &middot; ${esc(u.contact || "tanpa kontak")} &middot; daftar ${fmtDate(u.created)}</div>
    ${owner ? `<div class="mut">Akun tambahan milik <a class="ulink" href="/admin/u?id=${owner.id}"><b>${esc(owner.username)}</b></a> (pemilik yang memperpanjang &amp; mengganti password).</div>` : ""}
    ${subs.length ? `<div class="mut">Akun tambahan: ${subs.map((x) => `<a class="ulink" href="/admin/u?id=${x.id}">${esc(x.username)}</a>`).join(", ")}</div>` : ""}
    <a class="btn s" href="/admin/chat?u=${owner ? owner.id : uid}" style="margin-top:8px">Chat ${owner ? "pemiliknya" : "user ini"}</a></div>

  <section class="panel"><div class="ph"><h2>Perangkat</h2><span class="mut">Batas 1 HP per akun. <b>Kick</b>: HP itu keluar dan harus login ulang pakai password (ikatan HP dilepas, jadi pemilik bisa pindah HP). <b>Blokir</b>: seperti kick, dan HP itu tidak bisa login lagi sampai dibuka blokirnya. Koneksi yang sedang jalan terputus dalam ±5 menit (app 7.32 ke atas). ${rej3 ? `<b class="warn">${rej3} percobaan login ditolak dalam 3 hari terakhir.</b>` : ""}</span></div>
    <div class="kv"><span>HP terikat</span><b>${u.device ? esc(u.dname || "HP " + u.device.slice(0, 6)) : "belum ada"}</b>${u.device ? A("reset_device", "Reset HP (izinkan HP baru)", "n") : ""}</div>
    <h3 class="sub">Sedang login</h3>${sessRows}
    ${blkRows ? `<h3 class="sub">HP diblokir</h3>${blkRows}` : ""}
    <details class="more" style="margin:10px 12px"><summary>Riwayat perangkat (${dl.length})</summary>${logRows}</details>
  </section>

  <section class="panel"><div class="ph"><h2>Pemakaian data</h2><span class="mut">Unduh + unggah lewat proxy, dilaporkan app tiap ±2 menit dan saat koneksi diputus.</span></div>
    <div class="kv"><span>Hari ini</span><b>${fmtBytes(useTodayU)}</b></div>
    <div class="kv"><span>7 hari terakhir</span><b>${fmtBytes(use7)}</b></div>
    <div class="kv"><span>Total</span><b>${fmtBytes(u.used_bytes || 0)}</b></div>
    <details class="more" style="margin:10px 12px"><summary>Per hari (14 hari)</summary>${udRows}</details>
    <div class="ph" style="border-top:1px solid var(--line);margin-top:4px"><h3 class="sub" style="margin:0">Batas data harian user ini</h3><span class="mut">Kosongkan / <b>0</b> = ikut batas global. Kalau diisi, batas user ini yang dipakai. Lewat batas = tidak bisa cari/sambung sampai jam 00.00 WIB.</span></div>
    <div class="f" style="padding:0 12px">Batas (sekarang: <b>${(() => { const d = parseInt(u.day_mb, 10) || 0; return d ? (d >= 1024 ? d + " MB (= " + (d / 1024).toFixed(d % 1024 ? 1 : 0) + " GB)" : d + " MB") : "ikut global"; })()}</b>)</div>
    <form method="post" action="/admin/act" style="display:flex;gap:8px;padding:4px 12px 10px;align-items:stretch"><input type="hidden" name="a" value="usermb_set"><input type="hidden" name="id" value="${uid}"><input type="hidden" name="to" value="${to}">
      <input name="lim" inputmode="numeric" placeholder="0 = ikut global" value="${parseInt(u.day_mb, 10) || 0}" style="flex:1 1 auto;min-width:0;width:auto">
      <select name="unit" style="flex:0 0 84px;width:84px"><option value="mb">MB</option><option value="gb">GB</option></select>
      <button class="s">Simpan</button></form>
    <div style="padding:0 12px 12px">${A("usage_reset", "Reset pemakaian hari ini", "n")}</div>
  </section>

  <section class="panel"><div class="ph"><h2>VIP</h2><span class="mut">${on ? `Aktif, sisa ${u.vip_until - now < 86400000 ? Math.max(1, Math.ceil((u.vip_until - now) / 3600000)) + " jam" : left + " hari"} (sampai ${fmtDate(u.vip_until)})` : u.vip_until ? "Habis sejak " + fmtDate(u.vip_until) : "Belum pernah aktif"}</span></div>
    <div class="btnrow">${A("vip_add", "+1 hari", "g", H("days", 1))}${A("vip_add", "+7 hari", "g", H("days", 7))}${A("vip_add", "+30 hari", "g", H("days", 30))}${A("vip_add", "-1 hari", "n", H("days", -1))}${on ? A("vip_off", "Cabut VIP", "r") : ""}</div>
    <div class="frow">
      <form method="post" action="/admin/act" class="inl"><input type="hidden" name="a" value="vip_add"><input type="hidden" name="id" value="${uid}"><input type="hidden" name="to" value="${to}"><input name="hours" type="number" placeholder="jam" class="mini" required><button class="s g">Tambah jam</button></form>
      <form method="post" action="/admin/act" class="inl"><input type="hidden" name="a" value="vip_set"><input type="hidden" name="id" value="${uid}"><input type="hidden" name="to" value="${to}"><input name="buy_time" placeholder="jam beli 14.23" class="mini" required autocomplete="off"><input name="days" type="number" placeholder="hari" class="mini" required><button class="s g">Atur dari jam beli</button></form>
    </div>
  </section>

  <section class="panel"><div class="ph"><h2>Akun</h2></div>
    <div class="frow">
      <form method="post" action="/admin/act" class="inl"><input type="hidden" name="a" value="reset_pw"><input type="hidden" name="id" value="${uid}"><input type="hidden" name="to" value="${to}"><input name="pw" placeholder="password baru (min 8)" class="mini" minlength="8" required><button class="s n">Ganti password</button></form>
      <form method="post" action="/admin/act" class="inl"><input type="hidden" name="a" value="set_email"><input type="hidden" name="id" value="${uid}"><input type="hidden" name="to" value="${to}"><input name="email" type="email" placeholder="email" class="mini" value="${esc(email)}"><button class="s n">Simpan email</button></form>
    </div>
    <div class="btnrow">${u.banned ? A("unban", "Unban", "g") : A("ban", "Ban akun", "r")}
      <form method="post" action="/admin/act" class="inl" onsubmit="return confirm('Hapus akun ${esc(u.username)}? Tidak bisa dibatalkan.')"><input type="hidden" name="a" value="del_user"><input type="hidden" name="id" value="${uid}"><input type="hidden" name="to" value="#user"><button class="s r">Hapus akun</button></form></div>
  </section>`);
}

async function adminDashboard(env) {
  const now = Date.now();
  const users = (await env.DB.prepare("SELECT * FROM users ORDER BY id DESC LIMIT 300").all()).results || [];
  const pool = (await env.DB.prepare("SELECT * FROM pool ORDER BY id").all()).results || [];
  const logs = (await env.DB.prepare("SELECT * FROM logs ORDER BY id DESC LIMIT 80").all()).results || [];
  const kvRows = (await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'app_%' OR k LIKE 'di_%'").all()).results || [];
  const appKv = Object.fromEntries(kvRows.map((r) => [r.k, r.v]));
  let srvList = [];
  try { srvList = JSON.parse(appKv.app_servers || "[]"); } catch {}
  const lastBk = parseInt((await env.DB.prepare("SELECT v FROM kv WHERE k = 'last_backup'").first())?.v || "0", 10) || 0;
  const orders = (await env.DB.prepare("SELECT o.*, b.username AS buyer FROM orders o LEFT JOIN users b ON b.id = o.user_id WHERE o.status = 'pending' ORDER BY o.id DESC LIMIT 50").all()).results || [];
  let paylog = [];
  try { paylog = (await env.DB.prepare("SELECT * FROM paylog ORDER BY ts DESC LIMIT 15").all()).results || []; } catch {}
  let suggests = [], seenSigs = [];
  try { suggests = (await env.DB.prepare("SELECT * FROM suggestions ORDER BY id DESC LIMIT 100").all()).results || []; } catch {}
  // koin: catatan dapat/tukar + pemegang koin terbanyak (panel Koin)
  let coinLogs = [], coinTop = [];
  try { coinLogs = (await env.DB.prepare("SELECT c.ts, c.kind, c.n, c.note, u.username FROM coin_log c JOIN users u ON u.id = c.user_id ORDER BY c.id DESC LIMIT 100").all()).results || []; } catch {}
  let resellers = [], rsR = { hour: 0, day: 0 };
  try { resellers = (await env.DB.prepare("SELECT r.*, (SELECT COUNT(*) FROM users u WHERE u.reseller_id = r.id) AS accs FROM resellers r ORDER BY r.id DESC LIMIT 200").all()).results || []; rsR = await rsRates(env); } catch {}
  try { coinTop = (await env.DB.prepare("SELECT username, coins, ref_code FROM users WHERE coins > 0 ORDER BY coins DESC LIMIT 20").all()).results || []; } catch {}
  try { seenSigs = (await env.DB.prepare("SELECT * FROM app_sigs ORDER BY n DESC LIMIT 20").all()).results || []; } catch {}
  const today = (await env.DB.prepare("SELECT user_id, n FROM daily WHERE day = ?").bind(dayKey(now)).all()).results || [];
  const todayMap = Object.fromEntries(today.map((r) => [r.user_id, r.n]));
  const dailyLim = await getDailyLimit(env);
  let useToday = {};
  try { useToday = Object.fromEntries((((await env.DB.prepare("SELECT user_id, bytes FROM usage_daily WHERE day = ?").bind(dayKey(now)).all()).results) || []).map((r) => [r.user_id, r.bytes])); } catch {}
  const useTodayTotal = Object.values(useToday).reduce((a, x) => a + (Number(x) || 0), 0);
  // daftar pemakaian hari ini per user (untuk panel Aktivitas): nama + byte, urut terbanyak
  const useTodayList = users.map((u) => ({ name: u.username, b: Number(useToday[u.id] || 0) })).filter((x) => x.b > 0).sort((a, b) => b.b - a.b);
  const emailMap = Object.fromEntries(((await env.DB.prepare("SELECT user_id, email FROM emails").all()).results || []).map((r) => [r.user_id, r.email]));
  const todayTotal = today.reduce((a, r) => a + (r.n || 0), 0);
  const chatUnread = await chatUnreadAdmin(env);
  const flash = (await env.DB.prepare("SELECT v FROM kv WHERE k = 'adm_flash'").first())?.v || "";
  if (flash) await env.DB.prepare("DELETE FROM kv WHERE k = 'adm_flash'").run();
  let bonuses = [], lastBuy = {}, gMap = {};
  try { bonuses = (await env.DB.prepare("SELECT b.*, (SELECT COUNT(*) FROM bonus_user x WHERE x.bonus_id = b.id AND x.claimed > 0) AS got FROM bonus b ORDER BY b.id DESC LIMIT 30").all()).results || []; } catch {}
  try {
    for (const r of ((await env.DB.prepare("SELECT user_id, MAX(ts) AS t FROM vip_log WHERE src IN ('order', 'admin') GROUP BY user_id").all()).results || [])) lastBuy[r.user_id] = r.t;
    for (const r of ((await env.DB.prepare("SELECT user_id, MAX(CASE WHEN paid_ts > 0 THEN paid_ts ELSE ts END) AS t FROM orders WHERE status = 'paid' GROUP BY user_id").all()).results || [])) lastBuy[r.user_id] = Math.max(lastBuy[r.user_id] || 0, r.t || 0);
    gMap = Object.fromEntries(((await env.DB.prepare("SELECT user_id, email FROM gauth").all()).results || []).map((r) => [r.user_id, r.email]));
  } catch {}
  let bonusWho = {};
  try {
    const ids = bonuses.slice(0, 15).map((b) => b.id);
    if (ids.length) for (const r of ((await env.DB.prepare("SELECT x.bonus_id, x.claimed, u.username FROM bonus_user x JOIN users u ON u.id = x.user_id WHERE x.bonus_id IN (" + ids.map(() => "?").join(",") + ") ORDER BY x.claimed DESC, u.username").bind(...ids).all()).results || [])) (bonusWho[r.bonus_id] = bonusWho[r.bonus_id] || []).push(r);
  } catch {}
  let rejMap = {};
  try { rejMap = Object.fromEntries(((await env.DB.prepare("SELECT user_id, COUNT(*) AS n FROM devlog WHERE ts > ? AND what LIKE 'ditolak%' GROUP BY user_id").bind(now - 3 * 86400000).all()).results || []).map((r) => [r.user_id, r.n])); } catch {}

  const act = (a, id, label, cls = "", extra = "", to = "") =>
    `<form method="post" action="/admin/act" class="inl"><input type="hidden" name="a" value="${a}"><input type="hidden" name="id" value="${id}"><input type="hidden" name="to" value="${to}">${extra}<button class="s ${cls}">${label}</button></form>`;
  const days = (n) => `<input type="hidden" name="days" value="${n}">`;
  const badge = (t, c) => `<span class="bdg ${c}">${t}</span>`;

  const vipCount = users.filter((u) => u.vip_until > now).length;
  const poolOn = pool.filter((e) => e.enabled).length;

  const orderRows = orders.map((o) => `<tr>
    <td class="mono">#${o.id}</td><td><b>${esc(o.username)}</b>${o.for_uid ? `<div class="mut">akun tambahan &middot; dibeli ${esc(o.buyer || "?")}</div>` : ""}</td>
    <td>${esc(orderLabel(o))}<div class="mut">Rp ${fmtRp(o.price)}${o.pay_total && o.pay_exp > now ? " &middot; QR Rp " + fmtRp(o.pay_total) : ""}</div></td>
    <td class="mut">${fmtDate(o.ts)}</td>
    <td class="acts">${act("order_paid", o.id, "Sudah bayar", "g", "", "#pesanan")}${act("order_cancel", o.id, "Batal", "n", "", "#pesanan")}</td></tr>`).join("");

  const nameOf = Object.fromEntries(users.map((x) => [x.id, x.username]));
  const userRows = users.map((u) => {
    const on = u.vip_until > now;
    const left = on ? Math.ceil((u.vip_until - now) / 86400000) : 0;
    const rej = rejMap[u.id] || 0;
    return `<tr data-q="${esc(u.username.toLowerCase())} ${esc((u.contact || "").toLowerCase())} ${esc((emailMap[u.id] || "").toLowerCase())}">
    <td><a class="ulink" href="/admin/u?id=${u.id}"><b>${esc(u.username)}</b></a>${u.banned ? " " + badge("ban", "off") : ""}${u.owner_id ? `<div class="mut">akun tambahan milik <a class="ulink" href="/admin/u?id=${u.owner_id}">${esc(nameOf[u.owner_id] || "#" + u.owner_id)}</a></div>` : ""}<div class="mut">${esc(emailMap[u.id] || "tanpa email")}${gMap[u.id] ? ' <span class="bdg g" title="masuk web pakai Google">G</span>' : ""}</div>${todayMap[u.id] ? `<div class="mut">&#128269; ${todayMap[u.id]}${dailyLim ? "/" + dailyLim : ""}x cari hari ini ${dailyLim && todayMap[u.id] >= dailyLim ? '<span class="bdg off">habis</span> ' : ""}${act("daily_reset", u.id, "Reset", "n", "", "#user")}</div>` : ""}<div class="mut">&#128241; ${u.device ? esc(u.dname || "HP " + u.device.slice(0, 6)) : "belum login"} ${rej ? `<span class="bdg off" title="percobaan login dari HP lain/diblokir, 3 hari terakhir">${rej}x ditolak</span>` : ""}</div><a class="btn s kel" href="/admin/u?id=${u.id}">Kelola &rsaquo;</a></td>
    <td>${on ? badge("VIP", "on") : badge("off", "off")}<div class="mut">${on ? "sisa " + (u.vip_until - now < 86400000 ? Math.max(1, Math.ceil((u.vip_until - now) / 3600000)) + " jam" : left + " hari") : "-"}</div><div class="mut" title="pemakaian data: hari ini / total">&#128246; ${fmtBytes(useToday[u.id] || 0)} / ${fmtBytes(u.used_bytes || 0)}</div></td></tr>`;
  }).join("");

  const poolRows = pool.map((e) => `<tr>
    <td><b>${esc(e.label)}</b><div class="mut">${badge(e.kind === "resi" ? "RESI" : "DC", "pri")} ${esc(e.style)}${e.tag_asn ? " · AS" + esc(e.tag_asn) : ""}${e.tag_cc ? " · " + esc(e.tag_cc) : ""}</div></td>
    <td class="mono mut">${esc(e.host)}:${e.port}<br>${esc(e.login.slice(0, 10))}…</td>
    <td>${e.enabled ? badge("aktif", "on") : badge("mati", "off")}<div class="mut">gagal ${e.fails} · pakai ${e.uses}<br>ok ${e.last_ok ? fmtDate(e.last_ok) : "-"}</div>${e.last_err && (e.last_err_ts || 0) > (e.last_ok || 0) ? `<div class="mut" style="color:var(--bad,#e5484d)" title="galat terakhir dari app">&#9888; ${esc(e.last_err)} · ${fmtDate(e.last_err_ts)}</div>` : ""}</td>
    <td class="acts">${act("pool_toggle", e.id, e.enabled ? "Matikan" : "Aktifkan", e.enabled ? "n" : "g", "", "#pool")}${act("pool_del", e.id, "Hapus", "r", "", "#pool")}</td></tr>`).join("");

  const logRows = logs.map((l) => `<tr><td class="mut mono">${fmtDate(l.ts).slice(5)}</td><td data-l="User">${esc(l.username)}</td><td data-l="Proxy">${esc(l.label || "-")}<div class="mut">${esc(l.kind || "")}</div></td><td class="mono" data-l="Minta">${esc(l.req)}</td><td data-l="Hasil">${l.result === "ok" ? badge("ok", "on") : badge(esc(l.result), "off")}</td></tr>`).join("");

  const nav = `<header class="top"><a class="brand" href="/admin"><img class="pp" src="/logo.png" alt=""><span>PROXY PIDZ <small>ADMIN</small></span></a>
    <nav class="tabs"><a href="#pesanan" data-t="pesanan">Pesanan${orders.length ? ` <i>${orders.length}</i>` : ""}</a><a href="#user" data-t="user">User</a><a href="#pool" data-t="pool">Proxy</a><a href="#bonus" data-t="bonus">Bonus</a><a href="#promo" data-t="promo">Promo${promoLive(env._promo) ? ' <i class="pon">on</i>' : ""}</a><a href="#musik" data-t="musik">Musik${(env._music && env._music.on) ? ' <i class="pon">on</i>' : ""}</a><a href="#tutor" data-t="tutor">Tutorial${(env._tutor && env._tutor.items.length) ? ` <i>${env._tutor.items.length}</i>` : ""}</a><a href="#koin" data-t="koin">Koin${coinLogs.length ? ` <i>${coinLogs.length}</i>` : ""}</a><a href="#reseller" data-t="reseller">Reseller${resellers.length ? ` <i>${resellers.length}</i>` : ""}</a><a href="#log" data-t="log">Aktivitas</a><a href="#saran" data-t="saran">Saran${suggests.length ? ` <i>${suggests.length}</i>` : ""}</a><a href="#set" data-t="set">Pengaturan</a><a href="/admin/chat" class="chatlink">Chat${chatUnread ? ` <i>${chatUnread}</i>` : ""}</a></nav>
    <form method="post" action="/admin/logout" class="inl"><button class="s n">Keluar</button></form></header>`;

  const today0 = dayKey(now), yday0 = dayKey(now - DAY_MS);
  const bUserRows = users.filter((u) => !u.banned).map((u) => `<label class="pick" data-q="${esc(u.username.toLowerCase())}"><input type="checkbox" name="uid" value="${u.id}"><span><b>${esc(u.username)}</b> ${u.vip_until > now ? badge("VIP", "on") : badge("off", "off")}<small>${lastBuy[u.id] ? "beli " + fmtDate(lastBuy[u.id]).slice(0, 16) : "belum ada pembelian"}</small></span></label>`).join("");
  const bonusRows = bonuses.map((b) => {
    const who = bonusWho[b.id] || [];
    const exp = b.until && b.until < now;
    return `<tr><td><b>${esc(b.title)}</b><div class="mut">${esc(b.target || "")} &middot; ${fmtDate(b.created)}</div>${who.length ? `<details class="more"><summary>Lihat penerima</summary><div class="mbox">${who.map((w) => `<span class="bdg ${w.claimed ? "on" : ""}">${esc(w.username)}${w.claimed ? " &#10003;" : ""}</span>`).join(" ")}</div></details>` : ""}</td>
      <td><b>+${durLabel(b.ms)}</b></td><td><b>${b.got || 0}</b><span class="mut">/${b.n}</span></td>
      <td>${!b.active ? badge("dihentikan", "off") : exp ? badge("lewat batas", "off") : badge("aktif", "on")}<div class="mut">${b.until ? "sampai " + fmtDate(b.until) : "tanpa batas"}</div></td>
      <td class="acts">${act("bonus_stop", b.id, b.active ? "Hentikan" : "Aktifkan lagi", "n", "", "#bonus")}<form method="post" action="/admin/act" class="inl" onsubmit="return confirm('Hapus bonus ini? Yang belum klaim tidak bisa klaim lagi.')"><input type="hidden" name="a" value="bonus_del"><input type="hidden" name="id" value="${b.id}"><input type="hidden" name="to" value="#bonus"><button class="s r">Hapus</button></form></td></tr>`;
  }).join("");
  return layout("Admin - Proxy Pidz", `
  ${flash ? `<div class="alert g flash">${esc(flash)}</div>` : ""}
  <div class="stats">
    <div class="stat"><span>User</span><b>${users.length}</b></div>
    <div class="stat"><span>VIP aktif</span><b class="ok">${vipCount}</b></div>
    <div class="stat"><span>Pesanan menunggu</span><b${orders.length ? ' class="warn"' : ""}>${orders.length}</b></div>
    <div class="stat"><span>Proxy aktif</span><b>${poolOn}<small>/${pool.length}</small></b></div>
    <div class="stat"><span>Koneksi hari ini</span><b>${todayTotal}</b></div>
    <div class="stat"><span>Data hari ini</span><b>${fmtBytes(useTodayTotal)}</b></div>
  </div>

  <section id="pesanan" class="panel" data-tab="pesanan"><div class="ph"><h2>Pesanan menunggu bayar</h2><span class="mut">${payOn(env) ? "Pesanan yang dibayar lewat QRIS lunas sendiri. Tekan \"Sudah bayar\" hanya untuk yang bayar di luar QRIS." : "Tekan \"Sudah bayar\" setelah uang masuk, masa aktif otomatis bertambah."}</span></div>
    <div class="wrap"><table><tr><th>No</th><th>User</th><th>Paket</th><th>Waktu</th><th></th></tr>${orderRows || '<tr><td colspan="5" class="empty">Tidak ada pesanan menunggu.</td></tr>'}</table></div>
    <div class="ph" style="border-top:1px solid var(--line)"><h2>Uang masuk (QRIS)</h2><span class="mut">${
      !env.QRIS_STATIC || !env.WEBHOOK_SECRET ? "Belum aktif: isi QRIS_STATIC dan WEBHOOK_SECRET di Vercel, lalu Redeploy."
      : qrisProblem(env.QRIS_STATIC) ? esc(qrisProblem(env.QRIS_STATIC))
      : "Aktif. Alamat webhook untuk app Pantau Notif: " + esc(env._origin + "/api/payment/webhook")}</span></div>
    <div class="wrap"><table><tr><th>Waktu</th><th>Nominal</th><th>Pesanan</th></tr>${paylog.map((x) => `<tr><td class="mut">${fmtDate(x.ts)}</td><td><b>Rp ${fmtRp(x.amount)}</b></td><td>${x.order_id ? badge("#" + x.order_id + " lunas", "on") : badge(x.amount ? "tidak cocok" : "tanpa nominal", "off")}</td></tr>`).join("") || '<tr><td colspan="3" class="empty">Belum ada uang masuk.</td></tr>'}</table></div></section>

  <section id="user" class="panel" data-tab="user"><div class="ph"><h2>User</h2><input id="uq" class="search" placeholder="Cari username / kontak" autocomplete="off"></div>
    <details class="addp"><summary>Buat user baru</summary>
      <form method="post" action="/admin/act" class="g2"><input type="hidden" name="a" value="user_add"><input type="hidden" name="to" value="#user">
        <label class="f">Username (3-24, boleh huruf besar, spasi, angka, _ . -)<input name="username" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_. \\-]+" autocomplete="off"></label>
        <label class="f">Password (min 8)<input name="pw" required minlength="8" autocomplete="off"></label>
        <label class="f">Hari VIP (boleh 0)<input name="days" type="number" min="0" max="3650" value="0"></label>
        <label class="f">Jam tambahan (boleh 0)<input name="hours" type="number" min="0" max="87600" value="0"></label>
        <label class="f">Jam beli, WIB (opsional, mis. 14.23)<input name="buy_time" placeholder="14.23" inputmode="decimal" autocomplete="off"></label>
        <label class="f">Tanggal beli (kosong = hari ini)<input name="buy_date" type="date"></label>
        <label class="f">Kontak (opsional)<input name="contact" placeholder="mis. WA / Telegram"></label>
        <div class="full"><button>Buat user</button></div>
      </form></details>
    <div class="wrap"><table id="ut"><tr><th>Pengguna</th><th>VIP</th></tr>${userRows || '<tr><td colspan="2" class="empty">Belum ada user.</td></tr>'}</table></div></section>

  <section id="pool" class="panel" data-tab="pool"><div class="ph"><h2>Pool proxy</h2><span class="mut">${poolOn} aktif dari ${pool.length}</span></div>
    <details class="addp"><summary>Tambah proxy</summary>
      <form method="post" action="/admin/act" class="g2"><input type="hidden" name="a" value="pool_add"><input type="hidden" name="to" value="#pool">
        <label class="f">Nama<input name="label" placeholder="mis. Resi 1"></label>
        <label class="f">Jenis<select name="kind"><option value="resi">Residential</option><option value="dc">Datacenter (cadangan)</option></select></label>
        <label class="f">Host<input name="host" placeholder="gw.dataimpulse.com" required></label>
        <label class="f">Port SOCKS5<input name="port" type="number" placeholder="824" required></label>
        <label class="f">Login<input name="login" required></label>
        <label class="f">Password<input name="pw" required></label>
        <label class="f">Gaya<select name="style"><option value="di">Gateway (negara/kota/ASN lewat username)</option><option value="ox">Gateway sesi (format customer-LOGIN-cc-id-city-x-sessid-N, port tetap)</option><option value="plain">Polos (login dipakai apa adanya)</option></select></label>
        <label class="f">Tag ASN (opsional, proxy statis)<input name="tag_asn" placeholder="mis. 23693"></label>
        <label class="f">Tag negara (opsional)<input name="tag_cc" placeholder="mis. id"></label>
        <div class="full"><button>Tambah proxy</button></div>
      </form></details>
    <div class="wrap"><table><tr><th>Nama</th><th>Alamat</th><th>Status</th><th></th></tr>${poolRows || '<tr><td colspan="4" class="empty">Belum ada proxy.</td></tr>'}</table></div></section>

${promoAdmin(env)}
${musicAdmin(env)}
${tutorAdmin(env)}
  <section id="koin" class="panel" data-tab="koin"><div class="ph"><h2>Koin referral</h2><span class="mut">Siapa yang <b>dapat koin</b> (temannya beli lewat kodenya) dan yang <b>menukar koin</b> jadi masa aktif. 1 koin = 2 jam.</span></div>
    <div style="padding:0 12px 6px"><h3 style="margin:10px 0 6px;font-size:14px">Aktivitas koin terbaru</h3>
      <div style="display:flex;flex-direction:column;gap:8px">
      ${coinLogs.length ? coinLogs.map((c) => { const earn = c.kind === "earn"; return `<div class="mtr"><div class="mmeta"><b>${esc(c.username)}</b> ${badge((earn ? "+" : "-") + c.n + " koin", earn ? "on" : "pri")}<small>${fmtDate(c.ts)}</small><div style="margin-top:2px">${earn ? "Dapat koin" : "Tukar koin"} &middot; ${esc(c.note || "")}</div></div></div>`; }).join("") : '<div class="empty" style="padding:14px">Belum ada aktivitas koin.</div>'}
      </div>
      <h3 style="margin:16px 0 6px;font-size:14px">Pemegang koin terbanyak</h3>
      <div style="display:flex;flex-direction:column;gap:8px">
      ${coinTop.length ? coinTop.map((t) => `<div class="mtr"><div class="mmeta"><b>${esc(t.username)}</b> ${badge(t.coins + " koin", "on")}<small>kode ${esc(t.ref_code || "-")} &middot; bisa ditukar jadi ${t.coins * 2} jam</small></div></div>`).join("") : '<div class="empty" style="padding:14px">Belum ada yang punya koin.</div>'}
      </div>
    </div></section>
  <section id="saran" class="panel" data-tab="saran"><div class="ph"><h2>Saran dari pembeli</h2><span class="mut">Masukan yang dikirim pembeli lewat app (Setting &rsaquo; Kirim saran).</span></div>
    <div style="padding:0 12px 12px;display:flex;flex-direction:column;gap:8px">
      ${suggests.length ? suggests.map((r) => `<div class="mtr"><div class="mmeta"><b>${esc(r.uname || "?")}</b><small>${new Date(r.ts || 0).toLocaleString("id-ID")}</small><div style="margin-top:4px;white-space:pre-wrap">${esc(r.body || "")}</div></div><form method="post" action="/admin/act" onsubmit="return confirm('Hapus saran ini?')"><input type="hidden" name="a" value="suggest_del"><input type="hidden" name="id" value="${r.id}"><input type="hidden" name="to" value="#saran"><button class="s r">Hapus</button></form></div>`).join("") : '<div class="empty" style="padding:14px">Belum ada saran.</div>'}
    </div></section>
  <section id="bonus" class="panel" data-tab="bonus"><div class="ph"><h2>Bonus</h2><span class="mut">Bonus masa aktif. Penerima menekan <b>Klaim</b> di halaman akun web atau di aplikasi (7.61 ke atas), lalu masa aktifnya bertambah.</span></div>
    <details class="addp" open><summary>Buat bonus baru</summary>
    <form method="post" action="/admin/act" id="bf" class="bform"><input type="hidden" name="a" value="bonus_add"><input type="hidden" name="to" value="#bonus">
      <div class="g4">
        <label class="f">Judul<input name="title" maxlength="80" placeholder="mis. Bonus maaf server down"></label>
        <label class="f">Hari<input name="days" type="number" min="0" max="3650" value="1"></label>
        <label class="f">Jam<input name="hours" type="number" min="0" max="87600" value="0"></label>
        <label class="f">Batas klaim (hari, 0 = tanpa batas)<input name="window" type="number" min="0" max="365" value="3"></label>
      </div>
      <div class="f" style="margin-top:12px">Penerima</div>
      <div class="segs">
        <label><input type="radio" name="seg" value="users" checked><span>Pilih user</span></label>
        <label><input type="radio" name="seg" value="today"><span>Beli hari ini</span></label>
        <label><input type="radio" name="seg" value="yday"><span>Beli kemarin</span></label>
        <label><input type="radio" name="seg" value="range"><span>Beli tanggal…</span></label>
        <label><input type="radio" name="seg" value="vip"><span>Semua VIP aktif</span></label>
        <label><input type="radio" name="seg" value="all"><span>Semua user</span></label>
      </div>
      <div class="segp" data-seg="users">
        <div class="prow"><input id="bq" class="search" placeholder="Cari username" autocomplete="off"><button type="button" class="s n" id="ball">Centang yang tampil</button><button type="button" class="s n" id="bnone">Kosongkan</button></div>
        <div class="picks" id="bpicks">${bUserRows || '<div class="mut">Belum ada user.</div>'}</div>
        <details class="more"><summary>Atau tempel daftar username</summary><textarea name="unames" rows="3" placeholder="satu username per baris"></textarea></details>
      </div>
      <div class="segp" data-seg="range" hidden><div class="g4"><label class="f">Dari tanggal<input name="dfrom" type="date" value="${yday0}"></label><label class="f">Sampai tanggal<input name="dto" type="date" value="${today0}"></label></div></div>
      <div class="prev" id="bprev">Pilih penerima…</div>
      <button>Buat bonus</button>
      <p class="mut">"Beli" = pesanan yang dikonfirmasi lunas, user baru dibuat admin dengan VIP, atau VIP yang ditambah admin pada tanggal itu (WIB). Bonus tidak ikut dihitung sebagai pembelian.</p>
    </form></details>
    <div class="wrap"><table><tr><th>Bonus</th><th>Jumlah</th><th>Diklaim</th><th>Status</th><th></th></tr>${bonusRows || '<tr><td colspan="5" class="empty">Belum ada bonus.</td></tr>'}</table></div></section>
  <script>
  (function(){var f=document.getElementById('bf');if(!f)return;var pv=document.getElementById('bprev'),q=document.getElementById('bq'),pk=document.getElementById('bpicks'),tm=0;
   function seg(){var r=f.querySelector('input[name=seg]:checked');return r?r.value:'users'}
   function show(){var s=seg();f.querySelectorAll('.segp').forEach(function(d){d.hidden=d.getAttribute('data-seg')!==s});prev()}
   function prev(){var s=seg();if(s==='users'){var n=pk.querySelectorAll('input:checked').length,t=(f.unames.value.trim()?f.unames.value.trim().split(/[\\n,;]+/).length:0);pv.textContent=n+' user dicentang'+(t?' + '+t+' username ditempel':'');return}
    clearTimeout(tm);pv.textContent='Menghitung…';tm=setTimeout(function(){var u='/admin/bonus/preview?seg='+s+'&from='+encodeURIComponent(f.dfrom.value)+'&to='+encodeURIComponent(f.dto.value);
    fetch(u,{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){pv.innerHTML='<b>'+j.n+' penerima</b> &middot; '+(j.names||[]).map(function(x){return x.replace(/[&<>]/g,'')}).join(', ')+(j.n>(j.names||[]).length?' …':'')}).catch(function(){pv.textContent='Gagal menghitung'})},250)}
   f.addEventListener('change',function(e){if(e.target.name==='seg')show();else prev()});f.unames.addEventListener('input',prev);
   q.addEventListener('input',function(){var v=q.value.trim().toLowerCase();pk.querySelectorAll('.pick').forEach(function(l){l.style.display=l.getAttribute('data-q').indexOf(v)<0?'none':''})});
   document.getElementById('ball').onclick=function(){pk.querySelectorAll('.pick').forEach(function(l){if(l.style.display!=='none')l.querySelector('input').checked=true});prev()};
   document.getElementById('bnone').onclick=function(){pk.querySelectorAll('input').forEach(function(i){i.checked=false});prev()};
   show()})();
  </script>

  <section id="reseller" class="panel" data-tab="reseller"><div class="ph"><h2>Reseller</h2><span class="mut">Reseller punya <b>saldo</b> dan bisa bikin/perpanjang akun pelanggan pakai saldo (harga per jam/hari kamu atur di bawah). Top-up saldo lewat QRIS otomatis (pantau notif). Halaman login reseller: <b>/reseller</b>.</span></div>
    <div style="padding:0 12px 12px">
      <h3 style="margin:10px 0 6px;font-size:14px">Harga untuk reseller</h3>
      <form method="post" action="/admin/act" class="g2" style="align-items:end"><input type="hidden" name="a" value="rs_rate"><input type="hidden" name="to" value="#reseller">
        <label class="f">Rp per jam<input name="hour" inputmode="numeric" value="${rsR.hour}"></label>
        <label class="f">Rp per hari<input name="day" inputmode="numeric" value="${rsR.day}"></label>
        <button class="s">Simpan harga</button></form>
      <h3 style="margin:16px 0 6px;font-size:14px">Tambah reseller</h3>
      <form method="post" action="/admin/act" class="g2"><input type="hidden" name="a" value="rs_add"><input type="hidden" name="to" value="#reseller">
        <input name="username" placeholder="Username reseller" required><input name="pw" placeholder="Password (min 8)" required>
        <button class="s">Tambah</button></form>
      <h3 style="margin:16px 0 6px;font-size:14px">Daftar reseller (${resellers.length})</h3>
      <div style="display:flex;flex-direction:column;gap:10px">
      ${resellers.length ? resellers.map((r) => `<div class="mtr"><div class="mmeta"><b>${esc(r.username)}</b> ${badge("Rp " + fmtRp(r.saldo), "on")} ${r.banned ? badge("diblokir", "pri") : ""}<small>${r.accs} akun &middot; dibuat ${fmtDate(r.created)}</small>
        <form method="post" action="/admin/act" class="inl" style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><input type="hidden" name="a" value="rs_saldo"><input type="hidden" name="id" value="${r.id}"><input type="hidden" name="to" value="#reseller">
          <input name="amount" inputmode="numeric" placeholder="+/- saldo" style="width:130px"><button class="s">Ubah saldo</button></form>
        <div class="row" style="margin-top:6px"><form method="post" action="/admin/act" class="inl"><input type="hidden" name="a" value="rs_ban"><input type="hidden" name="id" value="${r.id}"><input type="hidden" name="to" value="#reseller"><button class="s ${r.banned ? "" : "r"}">${r.banned ? "Aktifkan" : "Blokir"}</button></form></div></div></div>`).join("") : '<div class="empty" style="padding:14px">Belum ada reseller.</div>'}
      </div>
    </div>
  </section>

  <section id="log" class="panel" data-tab="log"><div class="ph"><h2>Pemakaian data hari ini</h2><span class="mut">${dayKey(now)} &middot; total <b>${fmtBytes(useTodayTotal)}</b> dari ${useTodayList.length} user. Dihitung dari yang dilaporkan aplikasi; reset otomatis tiap hari.</span></div>
    <div class="wrap"><table><tr><th>User</th><th>Pemakaian hari ini</th></tr>${useTodayList.map((x) => `<tr><td>${esc(x.name)}</td><td class="mono" data-l="Hari ini">${fmtBytes(x.b)}</td></tr>`).join("") || '<tr><td colspan="2" class="empty">Belum ada pemakaian hari ini.</td></tr>'}</table></div></section>
  <section class="panel" data-tab="log"><div class="ph"><h2>Aktivitas terbaru</h2><span class="mut">Hanya waktu, proxy, dan lokasi/ASN yang diminta. Dihapus otomatis setelah 30 hari.</span></div>
    <div class="wrap"><table><tr><th>Waktu</th><th>User</th><th>Proxy</th><th>Minta</th><th>Hasil</th></tr>${logRows || '<tr><td colspan="5" class="empty">Kosong.</td></tr>'}</table></div></section>
  <section id="app" class="panel" data-tab="set"><div class="ph"><h2>Update aplikasi</h2><span class="mut">Kalau kode versi di sini lebih besar dari versi di HP pembeli, app menampilkan "Update tersedia". Tekan Update: APK terunduh dan terpasang langsung dari dalam app (7.62 ke atas).</span></div>
    <div class="upbox" id="upbox">
      <div class="uph"><b>Unggah APK baru</b><span class="mut">Paling gampang: pilih file ProxyPidz.apk. Versi &amp; kode terbaca otomatis.</span></div>
      <label class="upick"><input type="file" id="apkf" accept=".apk,application/vnd.android.package-archive"><span>&#128230; Pilih file APK</span></label>
      <div class="upinfo" id="upinfo" hidden></div>
      <div class="upbar" id="upbar" hidden><i id="upfill"></i></div>
      <div class="upst mut" id="upst"></div>
      <label class="f" id="upnotesw" hidden>Catatan untuk pembeli (opsional)<input id="upnotes" maxlength="400" placeholder="mis. Cari IP lebih cepat" value=""></label>
      <button type="button" id="upgo" hidden disabled>Lanjut update</button>
    </div>
    <script>
async function apkInfo(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let e = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error("File ini bukan APK.");
  const cnt = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true), ent = null;
  for (let k = 0; k < cnt && p + 46 <= buf.length; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    const name = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nlen));
    if (name === "AndroidManifest.xml") { ent = { method: dv.getUint16(p + 10, true), csize: dv.getUint32(p + 20, true), loff: dv.getUint32(p + 42, true) }; break; }
    p += 46 + nlen + xlen + clen;
  }
  if (!ent) throw new Error("File ini bukan APK (AndroidManifest.xml tidak ada).");
  const lh = ent.loff, st = lh + 30 + dv.getUint16(lh + 26, true) + dv.getUint16(lh + 28, true);
  let xml = buf.subarray(st, st + ent.csize);
  if (ent.method === 8) xml = new Uint8Array(await new Response(new Blob([xml]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  return parseAxml(xml);
}
function parseAxml(b) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const strings = [], resIds = [], out = {};
  const RES = { 0x0101021b: "versionCode", 0x0101021c: "versionName" };
  let p = 8;
  while (p + 8 <= b.length) {
    const type = dv.getUint16(p, true), size = dv.getUint32(p + 4, true);
    if (!size) break;
    if (type === 0x0001) {
      const n = dv.getUint32(p + 8, true), flags = dv.getUint32(p + 16, true), sStart = dv.getUint32(p + 20, true), utf8 = (flags & 0x100) !== 0;
      for (let i = 0; i < n; i++) {
        let o = p + sStart + dv.getUint32(p + 28 + i * 4, true);
        if (utf8) {
          o += (b[o] & 0x80) ? 2 : 1;
          let bl = b[o];
          if (bl & 0x80) { bl = ((bl & 0x7f) << 8) | b[o + 1]; o += 2; } else o += 1;
          strings.push(new TextDecoder().decode(b.subarray(o, o + bl)));
        } else {
          let l = dv.getUint16(o, true); o += 2;
          if (l & 0x8000) { l = ((l & 0x7fff) << 16) | dv.getUint16(o, true); o += 2; }
          let s = ""; for (let j = 0; j < l; j++) s += String.fromCharCode(dv.getUint16(o + j * 2, true));
          strings.push(s);
        }
      }
    } else if (type === 0x0180) {
      for (let o = p + 8; o < p + size; o += 4) resIds.push(dv.getUint32(o, true));
    } else if (type === 0x0102) {
      if (strings[dv.getUint32(p + 20, true)] === "manifest") {
        const aStart = dv.getUint16(p + 24, true), aSize = dv.getUint16(p + 26, true), aCount = dv.getUint16(p + 28, true);
        for (let i = 0; i < aCount; i++) {
          const a = p + 16 + aStart + i * aSize, ni = dv.getUint32(a + 4, true);
          const an = RES[resIds[ni]] || strings[ni];
          const raw = dv.getInt32(a + 8, true), dtype = b[a + 15], dval = dv.getUint32(a + 16, true);
          out[an] = raw >= 0 ? strings[raw] : dtype === 0x03 ? strings[dval] : dval;
        }
        return { pkg: String(out.package || ""), code: parseInt(out.versionCode, 10) || 0, name: String(out.versionName || "") };
      }
    }
    p += size;
  }
  throw new Error("Versi di APK tidak terbaca.");
}

(function(){
  var CUR=${parseInt(appKv.app_code || "0", 10) || 0}, PKG="com.proxyapp", PART=1048576;
  var f=document.getElementById('apkf'),info=document.getElementById('upinfo'),bar=document.getElementById('upbar'),fill=document.getElementById('upfill'),st=document.getElementById('upst'),go=document.getElementById('upgo'),nw=document.getElementById('upnotesw'),notes=document.getElementById('upnotes');
  var upId=null,meta=null,busy=false;
  function post(u,o){return fetch(u,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){return r.json()})}
  function say(t,bad){st.textContent=t;st.style.color=bad?'var(--bad,#f87171)':''}
  function b64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]||'')};r.onerror=no;r.readAsDataURL(blob)})}
  async function sha(file){var h=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());return Array.from(new Uint8Array(h)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
  f.addEventListener('change',async function(){
    if(busy||!f.files[0])return; var file=f.files[0]; upId=null; go.disabled=true; go.hidden=true; nw.hidden=true; bar.hidden=true; info.hidden=false;
    info.innerHTML='Membaca APK...';
    try{ meta=await apkInfo(file) }catch(e){ info.innerHTML='&#10007; '+String(e.message||e); say('',0); return }
    var mb=(file.size/1048576).toFixed(1);
    var okPkg=meta.pkg===PKG, okVer=meta.code>CUR;
    info.innerHTML='<div><span>Aplikasi</span><b>'+meta.pkg.replace(/[<>&]/g,'')+(okPkg?' &#10003;':' &#10007;')+'</b></div><div><span>Nama versi</span><b>'+String(meta.name).replace(/[<>&]/g,'')+'</b></div><div><span>Kode versi</span><b>'+meta.code+(okVer?' &#10003;':' &#10007;')+'</b></div><div><span>Ukuran</span><b>'+mb+' MB</b></div><div><span>Versi aktif sekarang</span><b>'+(CUR||'-')+'</b></div>';
    if(!okPkg){say('Ini bukan APK Proxy Pidz.',1);return}
    if(!okVer){say('Kode versi APK ('+meta.code+') harus lebih besar dari versi aktif ('+CUR+'). Naikkan versionCode lalu build ulang.',1);return}
    busy=true; bar.hidden=false; fill.style.width='0%';
    try{
      say('Menghitung sidik file...');
      var parts=Math.ceil(file.size/PART);
      var s=await post('/admin/apk/start',{pkg:meta.pkg,code:meta.code,name:meta.name,size:file.size,parts:parts,sha:await sha(file)});
      if(!s.ok)throw new Error(s.error||'Gagal memulai');
      for(var n=0;n<parts;n++){
        var data=await b64(file.slice(n*PART,Math.min(file.size,(n+1)*PART))), ok=false, err='';
        for(var t=0;t<3&&!ok;t++){ try{ var r=await post('/admin/apk/part',{id:s.id,n:n,data:data}); ok=!!r.ok; err=r.error||'' }catch(e){ err='koneksi putus' } if(!ok&&t<2) await new Promise(function(z){setTimeout(z,1500)}) }
        if(!ok)throw new Error('Potongan '+(n+1)+'/'+parts+' gagal: '+err);
        fill.style.width=Math.round((n+1)*100/parts)+'%'; say('Mengunggah '+(n+1)+'/'+parts+' ('+Math.round((n+1)*100/parts)+'%)');
      }
      upId=s.id; say('Unggahan selesai. Tekan Lanjut update untuk mengaktifkan.'); go.hidden=false; go.disabled=false; nw.hidden=false;
    }catch(e){ say(String(e.message||e),1) }
    busy=false;
  });
  go.addEventListener('click',async function(){
    if(!upId||busy)return; busy=true; go.disabled=true; say('Mengaktifkan...');
    try{ var r=await post('/admin/apk/finish',{id:upId,notes:notes.value}); if(!r.ok)throw new Error(r.error||'Gagal'); say(r.msg); setTimeout(function(){location.href='/admin#app';location.reload()},1200) }
    catch(e){ say(String(e.message||e),1); go.disabled=false }
    busy=false;
  });
})();
(function(){
  var PART=524288;
  var f=document.getElementById('mf'),pick=document.getElementById('mpick'),nm=document.getElementById('mname'),bar=document.getElementById('mbar'),fill=document.getElementById('mfill'),st=document.getElementById('mst');
  if(!f||!pick)return;
  var busy=false;
  function post(u,o){return fetch(u,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){return r.json()})}
  function say(t,bad){st.textContent=t;st.style.color=bad?'#dc2626':''}
  function b64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]||'')};r.onerror=no;r.readAsDataURL(blob)})}
  async function upOne(file,idx,n_total){
    var title=file.name.replace(/\.[^.]+$/,'').trim()||'Lagu';
    var parts=Math.ceil(file.size/PART);
    var s=await post('/admin/music/start',{t:title,mime:file.type||'audio/mpeg',size:file.size,parts:parts});
    if(!s.ok)throw new Error(s.error||'Gagal memulai');
    for(var n=0;n<parts;n++){
      var data=await b64(file.slice(n*PART,Math.min(file.size,(n+1)*PART))),ok=false,err='';
      for(var t=0;t<3&&!ok;t++){ try{ var r=await post('/admin/music/part',{id:s.id,n:n,data:data}); ok=!!r.ok; err=r.error||'' }catch(e){ err='koneksi putus' } if(!ok&&t<2) await new Promise(function(z){setTimeout(z,1200)}) }
      if(!ok)throw new Error('Potongan '+(n+1)+'/'+parts+' gagal: '+err);
      fill.style.width=Math.round((n+1)*100/parts)+'%'; say('Lagu '+idx+'/'+n_total+' ('+title+') \u2014 '+Math.round((n+1)*100/parts)+'%');
    }
    var fin=await post('/admin/music/finish',{id:s.id}); if(!fin.ok)throw new Error(fin.error||'Gagal');
  }
  pick.addEventListener('click',function(){ if(!busy) f.click() });
  f.addEventListener('change',async function(){
    if(busy||!f.files.length)return;
    var files=Array.prototype.slice.call(f.files);
    var tooBig=files.filter(function(x){return x.size>20*1048576});
    if(tooBig.length){say('Ada file > 20 MB: '+tooBig.map(function(x){return x.name}).join(', '),1);return}
    nm.textContent=files.length+' file dipilih';
    busy=true; bar.hidden=false; fill.style.width='0%';
    var done=0;
    try{
      for(var i=0;i<files.length;i++){ await upOne(files[i],i+1,files.length); done++; }
      say(done+' lagu tersimpan.'); setTimeout(function(){location.href='/admin#musik';location.reload()},900);
    }catch(e){ say((done>0?(done+' lagu masuk, lalu berhenti: '):'')+String(e.message||e),1) }
    busy=false; f.value='';
  });
})();
(function(){
  var PART=524288;
  var f=document.getElementById('tf'),pick=document.getElementById('tpick'),nm=document.getElementById('tname'),bar=document.getElementById('tbar'),fill=document.getElementById('tfill'),st=document.getElementById('tst');
  if(!f||!pick)return;
  var busy=false;
  function post(u,o){return fetch(u,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){return r.json()})}
  function say(t,bad){st.textContent=t;st.style.color=bad?'#dc2626':''}
  function b64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]||'')};r.onerror=no;r.readAsDataURL(blob)})}
  async function upOne(file,idx,n_total){
    var title=file.name.replace(/\.[^.]+$/,'').trim()||'Tutorial';
    var parts=Math.ceil(file.size/PART);
    var s=await post('/admin/tutor/start',{t:title,mime:file.type||'video/mp4',size:file.size,parts:parts});
    if(!s.ok)throw new Error(s.error||'Gagal memulai');
    for(var n=0;n<parts;n++){
      var data=await b64(file.slice(n*PART,Math.min(file.size,(n+1)*PART))),ok=false,err='';
      for(var t=0;t<3&&!ok;t++){ try{ var r=await post('/admin/tutor/part',{id:s.id,n:n,data:data}); ok=!!r.ok; err=r.error||'' }catch(e){ err='koneksi putus' } if(!ok&&t<2) await new Promise(function(z){setTimeout(z,1200)}) }
      if(!ok)throw new Error('Potongan '+(n+1)+'/'+parts+' gagal: '+err);
      fill.style.width=Math.round((n+1)*100/parts)+'%'; say('Video '+idx+'/'+n_total+' ('+title+') \u2014 '+Math.round((n+1)*100/parts)+'%');
    }
    var fin=await post('/admin/tutor/finish',{id:s.id}); if(!fin.ok)throw new Error(fin.error||'Gagal');
  }
  pick.addEventListener('click',function(){ if(!busy) f.click() });
  f.addEventListener('change',async function(){
    if(busy||!f.files.length)return;
    var files=Array.prototype.slice.call(f.files);
    var tooBig=files.filter(function(x){return x.size>50*1048576});
    if(tooBig.length){say('Ada video > 50 MB: '+tooBig.map(function(x){return x.name}).join(', ')+'. Kecilkan dulu (mis. 480p).',1);return}
    nm.textContent=files.length+' video dipilih';
    busy=true; bar.hidden=false; fill.style.width='0%';
    var done=0;
    try{
      for(var i=0;i<files.length;i++){ await upOne(files[i],i+1,files.length); done++; }
      say(done+' video tersimpan.'); setTimeout(function(){location.href='/admin#tutor';location.reload()},900);
    }catch(e){ say((done>0?(done+' video masuk, lalu berhenti: '):'')+String(e.message||e),1) }
    busy=false; f.value='';
  });
})();
    </script>
    <details class="more" style="padding:0 12px"><summary>Atau pakai link (MediaFire / Google Drive)</summary>
    ${(() => { let c = null; try { c = JSON.parse(appKv.app_url_chk || "null"); } catch {} return c && appKv.app_url ? `<div class="alert ${c.ok ? "g" : ""}" style="margin:12px 12px 0">${c.ok ? "&#10003;" : c.ok === false ? "&#10007;" : "&#9888;"} Cek link terakhir (${fmtDate(c.t)}): ${esc(c.msg)}</div>` : ""; })()}
    <form method="post" action="/admin/act" class="upf"><input type="hidden" name="a" value="app_update"><input type="hidden" name="to" value="#app">
      <div class="g4">
        <label class="f">Kode versi (versionCode)<input name="code" placeholder="mis. 114" value="${esc(appKv.app_code || "")}" inputmode="numeric" required></label>
        <label class="f">Nama versi (versionName)<input name="name" placeholder="mis. 7.62" value="${esc(appKv.app_name || "")}"></label>
      </div>
      <label class="f">Catatan untuk pembeli (opsional)<input name="notes" placeholder="mis. Cari IP lebih cepat, update dari dalam app" value="${esc(appKv.app_notes || "")}" maxlength="400"></label>
      <label class="f">Link APK<input name="url" placeholder="https://www.mediafire.com/file/... atau link Google Drive / .apk" value="${esc(appKv.app_url || "")}"></label>
      <div class="prow"><button class="s">Simpan &amp; cek link</button></div>
    </form>
    <form method="post" action="/admin/act" class="inl" style="padding:0 12px 4px"><input type="hidden" name="a" value="app_check"><input type="hidden" name="to" value="#app"><button class="s n">Cek ulang link sekarang</button></form></details>
    <details class="more" style="padding:4px 12px 12px"><summary>Cara update yang benar (biar tidak gagal)</summary><ol class="howto">
      <li>Build APK di GitHub Actions, unduh artifact <b>ProxyPidz-APK</b>, lalu ekstrak zip-nya sampai dapat file <b>ProxyPidz.apk</b>. Yang diunggah file .apk-nya, bukan zip.</li>
      <li>Di kotak <b>Unggah APK baru</b>, pilih file itu. Versi &amp; kode terbaca otomatis dan harus bertanda &#10003; (kode lebih besar dari versi aktif).</li>
      <li>Tunggu unggahan 100%, isi catatan kalau mau, lalu tekan <b>Lanjut update</b>.</li>
      <li>(Cara lain: link MediaFire / Drive di bagian "Atau pakai link", tekan Simpan &amp; cek link sampai muncul &#10003;.)</li>
      <li>Coba sendiri di HP: Akun &rarr; Cek pembaruan &rarr; Update. Pertama kali, Android meminta izin "pasang dari sumber ini"; izinkan lalu tekan Update lagi.</li>
    </ol><p class="mut">Penting: APK harus dari project yang sama (kunci tanda tangan pidz.keystore). APK dengan kunci lain ditolak HP. Versi app 7.61 ke bawah masih membuka link di browser: link MediaFire tetap bisa dipakai, pembeli tinggal tekan Download lalu pasang.</p></details></section>

  <section id="notice" class="panel" data-tab="set"><div class="ph"><h2>Info untuk pembeli</h2><span class="mut">Tampil di app semua pembeli (muncul sekali sebagai pop-up, lalu tetap ada di halaman Koneksi sampai info dihapus). Berlaku di app 7.57 ke atas.</span></div>
    <form method="post" action="/admin/act" style="display:grid;gap:8px;padding:12px"><input type="hidden" name="a" value="notice_set"><input type="hidden" name="to" value="#notice">
      <textarea name="text" rows="4" maxlength="800" placeholder="Contoh: Server sedang perawatan jam 22.00-23.00. Promo 7 hari Rp20.000 sampai Minggu!">${esc(appKv.app_notice || "")}</textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="s">Kirim / perbarui info</button>${appKv.app_notice ? '<button class="s2" name="text" value="">Hapus info</button>' : ""}</div>
      ${appKv.app_notice ? `<span class="mut">Dikirim ${fmtDate(parseInt(appKv.app_notice_t, 10) || 0)}</span>` : '<span class="mut">Belum ada info aktif.</span>'}</form></section>

  <section id="daily" class="panel" data-tab="set"><div class="ph"><h2>Batas cari/sambung harian</h2><span class="mut">Berapa kali tiap user boleh menekan Cari IP / Hubungkan per hari (satu tekanan = 1, berapa pun IP yang diperiksa). Reset otomatis jam 00.00 WIB. Isi <b>0</b> = tanpa batas. Jatah per user bisa direset di tab User.</span></div>
    <form method="post" action="/admin/act" style="display:grid;gap:8px;padding:12px"><input type="hidden" name="a" value="daily_set"><input type="hidden" name="to" value="#daily">
      <label class="f">Kali per hari (sekarang: <b>${dailyLim ? dailyLim + "x" : "tanpa batas"}</b>)<input name="lim" inputmode="numeric" value="${dailyLim}"></label>
      <button class="s">Simpan</button></form></section>

  <section id="datamb" class="panel" data-tab="set"><div class="ph"><h2>Batas pemakaian data harian</h2><span class="mut">Batas <b>kuota data</b> tiap user per hari (dihitung dari data yang dipakai lewat proxy). Kalau sudah lewat, user tidak bisa cari/sambung lagi sampai jam 00.00 WIB. Isi <b>0</b> = tanpa batas. Ini batas <b>global</b>; batas khusus per user bisa diatur di tab User (kalau diisi, batas user menang).</span></div>
    <form method="post" action="/admin/act" style="display:grid;gap:8px;padding:12px"><input type="hidden" name="a" value="datamb_set"><input type="hidden" name="to" value="#datamb">
      <label class="f">Batas data per hari (sekarang: <b>${(() => { const dmb = parseInt(appKv.app_daily_mb || "0", 10) || 0; return dmb ? (dmb >= 1024 ? dmb + " MB (= " + (dmb / 1024).toFixed(dmb % 1024 ? 1 : 0) + " GB)" : dmb + " MB") : "tanpa batas"; })()}</b>)</label>
      <div style="display:flex;gap:8px;align-items:stretch">
        <input name="lim" inputmode="numeric" placeholder="mis. 500" value="${parseInt(appKv.app_daily_mb || "0", 10) || 0}" style="flex:1 1 auto;min-width:0;width:auto">
        <select name="unit" style="flex:0 0 96px;width:96px"><option value="mb">MB</option><option value="gb">GB</option></select>
      </div>
      <button class="s">Simpan</button></form></section>

  <section id="sigcheck" class="panel" data-tab="set"><div class="ph"><h2>Anti-tiru APK</h2><span class="mut">Status: <span class="bdg ${appKv.app_sigcheck === "1" ? "on\">aktif" : "\">mati"}</span><br>Kalau aktif, server menolak login dari APK <b>yang di-tanda-tangani ulang</b> (hasil crack pakai keystore lain) &mdash; sidik jarinya beda dari yang resmi, jadi langsung ketahuan &amp; ditolak.<br>APK <b>lama asli</b> (sebelum v8.07, belum kirim sidik jari) <b>tetap boleh masuk</b> supaya pembeli lamamu tidak ikut terkunci. Kalau mau yang lama ikut ditolak, nyalakan <b>Mode ketat</b> di bawah &mdash; tapi lakukan hanya setelah semua pembeli update.<br>Sidik jari resmi: <span class="mono" style="font-size:11px;word-break:break-all">${OFFICIAL_SIG}</span></span></div>
    <form method="post" action="/admin/act" style="padding:12px"><input type="hidden" name="a" value="sigcheck_set"><input type="hidden" name="to" value="#sigcheck">
      <label class="pick"><input type="checkbox" name="on" value="1" ${appKv.app_sigcheck === "1" ? "checked" : ""} onchange="this.form.submit()"><span><b>Aktifkan anti-tiru</b> (tolak APK crack yang di-resign)</span></label>
    </form>
    <form method="post" action="/admin/act" style="padding:0 12px 12px"><input type="hidden" name="a" value="sigstrict_set"><input type="hidden" name="to" value="#sigcheck">
      <label class="pick"><input type="checkbox" name="on" value="1" ${appKv.app_sigstrict === "1" ? "checked" : ""} onchange="this.form.submit()"><span><b>Mode ketat</b> &mdash; tolak juga APK lama tanpa sidik jari (nyalakan setelah semua pembeli update)</span></label>
    </form>
    <div style="padding:0 12px 12px">
      <div class="mut" style="margin-bottom:6px">Sidik jari yang masuk (dari app pembeli). Yang paling sering & ber-versi terbaru biasanya APK resmimu. Pastikan sidik jari resmi = punyamu sebelum menyalakan.</div>
      ${(() => { const want = (appKv.app_sig && /^[a-f0-9]{64}$/i.test(appKv.app_sig)) ? appKv.app_sig.toLowerCase() : OFFICIAL_SIG; return (seenSigs.length ? seenSigs : []).map((r) => `<div class="mtr"><div class="mmeta"><b style="font-size:11px;word-break:break-all">${esc(r.sig)}</b><small>${r.n}x${r.ver ? " &middot; v" + esc(r.ver) : ""}${r.sig === want ? " &middot; <b style=color:#16a34a>RESMI</b>" : ""}</small></div>${r.sig === want ? "" : `<form method="post" action="/admin/act"><input type="hidden" name="a" value="sig_official"><input type="hidden" name="sig" value="${esc(r.sig)}"><input type="hidden" name="to" value="#sigcheck"><button class="s">Jadikan resmi</button></form>`}</div>`).join("") || `<div class="mut">Belum ada sidik jari masuk. Buka app resmi (v8.07+) dan coba login sekali, lalu refresh halaman ini.</div>`; })()}
      <div class="mut" style="margin:10px 0 4px">Sidik jari resmi sekarang: <span class="mono" style="font-size:11px;word-break:break-all">${esc((appKv.app_sig && /^[a-f0-9]{64}$/i.test(appKv.app_sig)) ? appKv.app_sig.toLowerCase() : OFFICIAL_SIG)}</span>${appKv.app_sig ? '' : ' (bawaan)'}</div>
      ${appKv.app_sig ? `<form method="post" action="/admin/act" style="display:inline"><input type="hidden" name="a" value="sig_reset"><input type="hidden" name="to" value="#sigcheck"><button class="s">Kembalikan ke bawaan</button></form>` : ""}
    </div></section>

  <section id="autooff" class="panel" data-tab="set"><div class="ph"><h2>Mati otomatis</h2><span class="mut">Koneksi proxy di HP pembeli diputus otomatis setelah sekian menit tersambung (walau sedang dipakai), supaya kuota tidak habis karena lupa dimatikan. Isi <b>0</b> = tidak pernah mati otomatis. Berlaku di app versi 7.50 ke atas, paling lambat 2 menit setelah disimpan.</span></div>
    <form method="post" action="/admin/act" style="display:grid;gap:8px;padding:12px"><input type="hidden" name="a" value="autooff_set"><input type="hidden" name="to" value="#autooff">
      <label class="f">Menit (sekarang: <b>${(() => { const r = appKv.app_autooff; const v = (r === undefined || r === "") ? 3 : (parseInt(r, 10) || 0); return v === 0 ? "tidak dibatasi" : v + " menit"; })()}</b>)<input name="min" inputmode="numeric" placeholder="mis. 3" value="${esc(appKv.app_autooff ?? "3")}"></label>
      <button class="s">Simpan</button></form></section>

  <section id="server" class="panel" data-tab="set"><div class="ph"><h2>Alamat server aplikasi</h2><span class="mut">Aplikasi mencoba dari atas ke bawah: yang paling atas = <b>utama</b>, sisanya cadangan. Perubahan sampai ke aplikasi pembeli saat app dibuka berikutnya, tanpa update APK. Tambahkan alamat hanya kalau sudah bisa dibuka; jangan hapus semua alamat yang masih jalan.</span></div>
    <div class="tw"><table><thead><tr><th>#</th><th>Alamat</th><th>Peran</th><th></th></tr></thead><tbody>
    ${srvList.length ? srvList.map((u, i) => `<tr><td>${i + 1}</td><td class="mono">${esc(u)}</td><td>${i === 0 ? '<span class="bdg on">utama</span>' : '<span class="bdg">cadangan</span>'}</td><td class="acts">${i > 0 ? act("servers_main", i, "Jadikan utama", "", "", "#server") : ""}${act("servers_del", i, "Hapus", "d", "", "#server")}</td></tr>`).join("") : '<tr><td colspan="4" class="mut">Belum ada. Aplikasi memakai daftar bawaan APK / servers.json di GitHub.</td></tr>'}
    </tbody></table></div>
    <form method="post" action="/admin/act" style="display:grid;gap:8px;padding:12px"><input type="hidden" name="a" value="servers_add"><input type="hidden" name="to" value="#server">
      <input name="url" placeholder="https://alamat-baru.com" required pattern="https://.+" style="font-family:var(--mono)">
      <label class="chk"><input type="checkbox" name="main" value="1"><span>Jadikan utama (taruh paling atas)</span></label>
      <button class="s">Tambah alamat</button></form></section>

  <section id="stok" class="panel" data-tab="set"><div class="ph"><h2>Cek stok DataImpulse</h2><span class="mut">${appKv.di_token ? (parseInt(appKv.di_token_bad || "0", 10) > 0 ? "Token DITOLAK/kedaluwarsa, tempel yang baru." : "Aktif.") : "Belum diisi (tanpa token, stok tidak dicek)."} Tempel token Bearer dari dashboard DataImpulse (F12, Network, header authorization). Kosongkan lalu simpan untuk mematikan.</span></div>
    <form method="post" action="/admin/act" style="display:grid;gap:8px;padding:12px"><input type="hidden" name="a" value="di_token"><input type="hidden" name="to" value="#stok">
      <input name="token" type="password" placeholder="Token Bearer (tidak ditampilkan lagi)" autocomplete="off">
      <button class="s">Simpan token</button></form></section>

  <section id="backup" class="panel" data-tab="set"><div class="ph"><h2>Cadangan data</h2><span class="mut">Dikirim otomatis ke email ${env.BACKUP_TO ? esc(env.BACKUP_TO) : "(belum diatur)"} setiap ada perubahan dan tiap hari. Terakhir: ${lastBk ? new Date(lastBk + 7 * 3600000).toISOString().slice(0, 16).replace("T", " ") + " WIB" : "belum pernah"}.</span></div>
    <div style="display:grid;gap:10px;padding:12px">
      <a class="btn" href="/admin/backup">Unduh cadangan sekarang</a>
      <form method="post" action="/admin/backup-send" class="inl"><button class="s">Kirim cadangan ke email sekarang</button></form>
      <details class="addp"><summary>Pulihkan dari cadangan</summary>
        <form method="post" action="/admin/restore" style="display:grid;gap:8px;padding:8px 0">
          <input type="file" id="bkf" accept=".json,application/json">
          <textarea name="data" id="bkt" rows="5" placeholder="Pilih file cadangan di atas, atau tempel isinya di sini" required></textarea>
          <button class="s">Pulihkan</button>
        </form></details>
    </div></section>
  <script>
  (function(){var f=document.getElementById('bkf'),t=document.getElementById('bkt');if(!f||!t)return;
  f.addEventListener('change',function(){var x=f.files&&f.files[0];if(!x)return;var r=new FileReader();r.onload=function(){t.value=r.result};r.readAsText(x)})})();
  </script>
  <script>
  (function(){var q=document.getElementById('uq'),t=document.getElementById('ut');if(!q||!t)return;
  q.addEventListener('input',function(){var v=q.value.trim().toLowerCase();t.querySelectorAll('tr[data-q]').forEach(function(r){r.style.display=r.getAttribute('data-q').indexOf(v)<0?'none':''})})})();
  </script>
  <style>
  section.panel{display:none}section.panel.show{display:block}
  .tabs a.on{background:var(--pri);color:var(--onpri)}
  details.addp>summary{cursor:pointer;font-weight:700;padding:12px 16px;list-style:none;background:var(--bg2);border-bottom:1px solid var(--line)}
  details.addp>summary::before{content:"+ ";font-weight:800}
  details.addp[open]>summary::before{content:"- "}
  </style>
  <script>
  (function(){var map={pesanan:'pesanan',user:'user',pool:'pool',bonus:'bonus',promo:'promo',musik:'musik',tutor:'tutor',koin:'koin',reseller:'reseller',saran:'saran',log:'log',app:'set',stok:'set',backup:'set',set:'set',notice:'set',autooff:'set',daily:'set',datamb:'set',server:'set',sigcheck:'set'};
  function go(){var h=(location.hash||'').slice(1),t=map[h]||'user';
   document.querySelectorAll('section.panel').forEach(function(s){s.classList.toggle('show',s.getAttribute('data-tab')===t)});
   document.querySelectorAll('.tabs a').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-t')===t)});
   if(map[h]&&map[h]!==h){var e=document.getElementById(h);if(e)e.scrollIntoView()}else window.scrollTo(0,0)}
  window.addEventListener('hashchange',go);go()})();
  </script>`, nav);
}
