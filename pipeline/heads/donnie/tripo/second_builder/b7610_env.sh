# B7610 6: the ONE text of the start I would ask (NOT GRANTED when written): the light's builder's one line for lights.ts
# 1511 (his paper at dee6f4d7, section 6 (iii), read once under B7610 5) as a served text: in the wrap's string
# "HEAD_WRAP_W" becomes "0.20" and the divisor "( 1.0 + hw ) * ( 1.0 + hw )" becomes "( 1.0 + hw ) * 1.05"; line 890
# stays 0.05; all else as shipped; no file changed. One regular expression over both places. Sourced, not run alone.
export RUN_L20_WHAT="the light's builder's line for lights.ts 1511: hw = 0.20 * uHeadWrapScale and the divisor ( 1.0 + hw ) * 1.05; line 890 left at 0.05"
export RUN_L20_RE='float hw = HEAD_WRAP_W \* uHeadWrapScale;([\s\S]{0,200}?)\( 1\.0 \+ hw \) \* \( 1\.0 \+ hw \)'
export RUN_L20_TO='float hw = 0.20 * uHeadWrapScale;$1( 1.0 + hw ) * 1.05'
