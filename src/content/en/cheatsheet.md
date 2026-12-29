
# Cheatsheet

A summary of the course commands. This page is a buffer: to find a command, use `/` and part of its description. `Space i` goes back to the index.

## Moving

| `h j k l` | left, down, up, right
| `w b e` | next word, previous word, end of the word
| `W B E` | the same, stopping only at spaces
| `0 ^ $` | column zero, first character, end of the line
| `f t F T` | to the character, to just before it and both backwards
| `; ,` | repeats the f or t, in the same direction or the opposite one
| `gg G 42G` | top, end, line 42
| `7j 7k` | jumps by the relative number
| `{ }` | previous and next blank line
| `%` | the matching ( ), [ ] or { }
| `Ctrl-d Ctrl-u` | half a screen
| `zz` | centers the line

## Operators

| `d c y` | deletes, changes, copies
| `dd cc yy` | the whole line
| `D C` | to the end of the line
| `> <` | indents, removes indentation
| `gc` | comments
| `gU gu` | uppercase, lowercase

## Objects, with `i` inside and `a` around

| `iw aw` | word
| `i" i' i(` | double quotes, single quotes, parentheses
| `i[ i{ i<` | brackets, braces, less-than and greater-than signs
| `it at` | HTML tag
| `ip ap` | paragraph

## Inserting

| `i a` | before and after the cursor
| `I A` | start and end of the line
| `o O` | new line below and above
| `R` | Replace mode: types over the text
| `Esc` | back to Normal

## Editing

| `x r` | deletes a character, replaces a character
| `p P` | pastes after, pastes before
| `"0p` | pastes the last copy, ignoring what was deleted
| `u Ctrl-r` | undoes, redoes
| `.` | repeats the last change
| `J ~` | joins lines, toggles the case
| `Ctrl-a Ctrl-x` | adds and subtracts one
| `v V Ctrl-v` | selection by character, line and block
| `qa q @a` | records, stops and runs the macro

## Searching

| `/ ?` | forward and backward
| `n N` | next and previous
| `* #` | word under the cursor
| `gn` | object: the next match
| `:%s/a/b/g` | substitutes in the whole file. With `c` at the end, it asks

## Files

| `:w :q :wq` | saves, closes, both
| `:q!` | closes without saving
| `:e path` | opens or creates
| `:ls :b name` | lists and picks a buffer
| `Ctrl-6` | switches to the last file
| `Ctrl-o Ctrl-i` | goes back and forward through the jumps
| `gd` | definition

## Explorer

| `Space e` | enters and leaves
| `Enter h Z` | opens, closes the folder, closes them all
| `a r d` | creates, renames, deletes
| `y p` | copies and pastes files
| `c` | copies with another name
| `Tab m` | marks, moves the marked ones here

## From VS Code to Vim

| Cmd-S | `:w`
| Cmd-P | `Space Space`
| Cmd-F | `/`
| Cmd-Shift-F | `Space /`
| Cmd-B | `Space e`
| Cmd-Z | `u`
| Cmd-Shift-Z | `Ctrl-r`
| Cmd-D | `*` `N` `cgn` and then `.`
| Cmd-Shift-L | `:%s/a/b/g`
| Cmd-/ | `gcc`
| Cmd-X with no selection | `dd`
| Shift-Option-down arrow | `yyp`
| Option-down arrow | `ddp`
| Option-right arrow | `w` or `e`
| Cmd-side arrows | `^` and `$`
| Cmd-up and down arrows | `gg` and `G`
| Cmd-Enter | `o`
| Cmd-Shift-Enter | `O`
| Ctrl-G | `42G`
| F12 | `gd`
| Ctrl-- | `Ctrl-o`
| Ctrl-Tab | `Ctrl-6`
| Shift-Option-drag | `Ctrl-v`
| double-click and type | `ciw`

## This site

| `Space` | menu
| `Ctrl-w h` `Ctrl-w l` | switches windows
| `:set mouse=a` | turns the mouse back on. `:set mouse=` turns it off
| `Space c` | picks the theme. `:colo nord` picks it by name
| `Space o` | changes to Portuguese. `:lan pt` does the same
| `:set nornu` | absolute numbers. `:set rnu` goes back to relative ones

=> /pratica Practice
=> / Back to the index
