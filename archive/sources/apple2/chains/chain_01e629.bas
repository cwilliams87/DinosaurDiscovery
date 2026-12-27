7120 VTAB 23: PRINT "Press the SPACE BAR when ready or": PRINT "ESC to cancel.";: HTAB 1
7130 VTAB 22: GET A$: IF A$ =  CHR$ (27) THEN 10
7140 IF A$ <  >  CHR$ (32) THEN 7120
7142 J = 0
7150 VTAB 21: PRINT Z$;"PR#";A
7155 X$ = "         ": PRINT