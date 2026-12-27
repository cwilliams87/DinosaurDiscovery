1160 IF  MID$ (AA$,J + 1,1) = "1" THEN AA = AA + 1
1170 NEXT
1175 ONERR  GOTO 400
1180 VTAB 14: PRINT "There are ";AA;" records presently in play."
1185 IF A$ = "3" THEN 2000
1190 VTAB 16: PRINT "This utility creates a new, blank game  saving file on the disk."