input.onGesture(Gesture.Shake, function () {
    if (running && game.isRunning()) {
        game.removeLife(1)
    }
})
function get_spawn_interval () {
    // Nová světýlka se objevují častěji (minimum 260 ms)
    return Math.max(260, 700 - game.score() * 20)
}
function get_spawn_count () {
    score = game.score()
    if (score >= 12) {
        return randint(1, 3)
    } else if (score >= 5) {
        return randint(1, 2)
    }
    return 1
}
input.onButtonPressed(Button.A, function () {
    if (running && player != null) {
        player.move(-1)
        player.ifOnEdgeBounce()
    }
})
input.onButtonPressed(Button.AB, function () {
    if (player != null) {
        player.delete()
    }
    game.setScore(0)
    game.setLife(1)
    player = game.createSprite(2, 4)
    running = true
    music.play(music.builtInPlayableMelody(Melodies.Entertainer), music.PlaybackMode.LoopingInBackground)
})
input.onButtonPressed(Button.B, function () {
    if (running && player != null) {
        player.move(1)
        player.ifOnEdgeBounce()
    }
})
function spawn_enemy_in_col (col: number) {
    enemy = game.createSprite(col, 0)
    while (enemy != null && !(enemy.isDeleted())) {
        basic.pause(get_fall_delay())
        if (!(running) || !(game.isRunning())) {
            if (!(enemy.isDeleted())) {
                enemy.delete()
            }
            break;
        }
        if (enemy.isDeleted()) {
            break;
        }
        // Kontrola kolize před posunem
        if (player != null && enemy.isTouching(player)) {
            enemy.delete()
            if (running && game.isRunning()) {
                game.removeLife(1)
            }
            break;
        }
        if (enemy.get(LedSpriteProperty.Y) < 4) {
            enemy.change(LedSpriteProperty.Y, 1)
            // Kontrola kolize po posunu dolů
            if (player != null && enemy.isTouching(player)) {
                enemy.delete()
                if (running && game.isRunning()) {
                    game.removeLife(1)
                }
                break;
            }
        } else {
            // Světýlko prošlo až na dno -> bod bez probliknutí a smazání
            if (running && game.isRunning()) {
                game.setScore(game.score() + 1)
            }
            enemy.delete()
            break;
        }
    }
}
function get_fall_delay () {
    // S rostoucím skóre světýlka padají rychleji (minimum 110 ms)
    return Math.max(110, 350 - game.score() * 12)
}
let enemy: game.LedSprite = null
let player: game.LedSprite = null
let score = 0
let running = false
let next_col = 0
// Úvodní obrazovka před startem
basic.showLeds(`
    # . # . #
    # # # # #
    . # # # .
    . . # . .
    . . # . .
    `)
// Hlavní smyčka vytváření světýlek s dynamickým intervalem
control.inBackground(function () {
    let count: number;
let cols: number[];
let idx: number;
while (true) {
        if (running && game.isRunning()) {
            count = get_spawn_count()
            // Vyber různé sloupce, aby nevznikla neprůchozí zeď
            cols = [
            0,
            1,
            2,
            3,
            4
            ]
            for (let index = 0; index < count; index++) {
                if (cols.length > 0) {
                    idx = randint(0, cols.length - 1)
                    next_col = cols.removeAt(idx)
                    control.inBackground(function spawn_one_enemy() {
                        spawn_enemy_in_col(next_col)
                    })
basic.pause(15)
                }
            }
        }
        basic.pause(get_spawn_interval())
    }
})
