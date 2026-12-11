input.onGesture(Gesture.Shake, function () {
    game.removeLife(1)
})
input.onButtonPressed(Button.A, function () {
    sprite.move(-1)
    sprite.ifOnEdgeBounce()
})
// A+B zároveň: melodie
input.onButtonPressed(Button.AB, function () {
    sprite = game.createSprite(2, 4)
    music.play(music.builtInPlayableMelody(Melodies.Entertainer), music.PlaybackMode.LoopingInBackground)
    game.setLife(2)
})
input.onButtonPressed(Button.B, function () {
    sprite.move(1)
    sprite.ifOnEdgeBounce()
})
let sprite: game.LedSprite = null
basic.showLeds(`
    # . # . #
    # # # # #
    . # # # .
    . . # . .
    . . # . .
    `)
