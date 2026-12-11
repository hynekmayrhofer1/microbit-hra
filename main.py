player: game.LedSprite = None
running = False
next_col = 0

def get_fall_delay():
    # S rostoucím skóre světýlka padají rychleji (minimum 110 ms)
    return max(110, 350 - game.score() * 12)

def get_spawn_interval():
    # Nová světýlka se objevují častěji (minimum 260 ms)
    return max(260, 700 - game.score() * 20)

def get_spawn_count():
    score = game.score()
    if score >= 12:
        return randint(1, 3)
    elif score >= 5:
        return randint(1, 2)
    return 1

def spawn_enemy_in_col(col):
    enemy = game.create_sprite(col, 0)
    while enemy is not None and not enemy.is_deleted():
        basic.pause(get_fall_delay())
        if not running or not game.is_running():
            if not enemy.is_deleted():
                enemy.delete()
            break
        if enemy.is_deleted():
            break

        # Kontrola kolize před posunem
        if player is not None and enemy.is_touching(player):
            enemy.delete()
            if running and game.is_running():
                game.remove_life(1)
            break

        if enemy.get(LedSpriteProperty.Y) < 4:
            enemy.change(LedSpriteProperty.Y, 1)
            # Kontrola kolize po posunu dolů
            if player is not None and enemy.is_touching(player):
                enemy.delete()
                if running and game.is_running():
                    game.remove_life(1)
                break
        else:
            # Světýlko prošlo až na dno -> bod bez probliknutí a smazání
            if running and game.is_running():
                game.set_score(game.score() + 1)
            enemy.delete()
            break

def spawn_one_enemy():
    spawn_enemy_in_col(next_col)

def on_button_pressed_a():
    if running and player is not None:
        player.move(-1)
        player.if_on_edge_bounce()
input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    if running and player is not None:
        player.move(1)
        player.if_on_edge_bounce()
input.on_button_pressed(Button.B, on_button_pressed_b)

def on_gesture_shake():
    if running and game.is_running():
        game.remove_life(1)
input.on_gesture(Gesture.SHAKE, on_gesture_shake)

def on_button_pressed_ab():
    global player, running
    if player is not None:
        player.delete()
    game.set_score(0)
    game.set_life(3)
    player = game.create_sprite(2, 4)
    running = True
    music.play(
        music.built_in_playable_melody(Melodies.ENTERTAINER),
        music.PlaybackMode.LOOPING_IN_BACKGROUND
    )
input.on_button_pressed(Button.AB, on_button_pressed_ab)

# Hlavní smyčka vytváření světýlek s dynamickým intervalem
def spawner_loop():
    global next_col
    while True:
        if running and game.is_running():
            count = get_spawn_count()
            # Vyber různé sloupce, aby nevznikla neprůchozí zeď
            cols = [0, 1, 2, 3, 4]
            for _ in range(count):
                if len(cols) > 0:
                    idx = randint(0, len(cols) - 1)
                    next_col = cols.remove_at(idx)
                    control.in_background(spawn_one_enemy)
                    basic.pause(15)
        basic.pause(get_spawn_interval())

control.in_background(spawner_loop)

# Úvodní obrazovka před startem
basic.show_leds("""
    # . # . #
    # # # # #
    . # # # .
    . . # . .
    . . # . .
    """)