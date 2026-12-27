7005 GOSUB 200
7020 VTAB 8: PRINT "Please enter the slot number of your    printer (usually 1) and press RETURN    or press ESC to cancel."
7060 VTAB 12: HTAB 1: PRINT "Slot ->    "
7070 VTAB 12: HTAB 9: GET A$
7080 IF A$ =  CHR$ (27) THEN 10
7090 IF A$ < "1" OR A$ > "6" THEN 7060
7091 A =  VAL (A$): POKE  - 16368,0: PRINT A
7092 B =  PEEK ( - ch?->"; SPC( 8): VTAB 17: HTAB 10