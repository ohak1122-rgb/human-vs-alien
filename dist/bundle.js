(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-a4iZLn/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-a4iZLn/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    bgmDesired = false;
    bgmPlayPending = false;
    bgmSoundId = null;
    unlockListenersAttached = false;
    handleFirstGesture = () => {
      this.unlockAndStartBgm();
    };
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
    }
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm.ogg", "assets/audio/bgm.mp3"],
        loop: true,
        volume: 0.34,
        preload: true,
        onplay: (id) => {
          this.bgmSoundId = id;
          this.bgmPlayPending = false;
          this.unlocked = true;
          this.removeUnlockListeners();
        },
        onplayerror: () => {
          this.bgmPlayPending = false;
          this.bgmSoundId = null;
          this.attachUnlockListeners();
          this.bgm?.once("unlock", () => {
            if (this.bgmDesired && !this.isBgmPlaying()) {
              this.playBgmOnce();
            }
          });
        },
        onloaderror: () => {
          this.bgmPlayPending = false;
        },
        onstop: () => {
          this.bgmPlayPending = false;
          this.bgmSoundId = null;
        }
      });
      const sfxConfig = [
        ["click", "assets/audio/sfx_click.wav", 0.45],
        ["block", "assets/audio/sfx_block.wav", 0.5],
        ["pickup", "assets/audio/sfx_pickup.wav", 0.4],
        ["redirect", "assets/audio/sfx_redirect.wav", 0.5],
        ["hop", "assets/audio/sfx_hop.wav", 0.28],
        ["bonk", "assets/audio/sfx_bonk.wav", 0.48],
        ["invade", "assets/audio/sfx_invade.wav", 0.55],
        ["birth", "assets/audio/sfx_birth.wav", 0.5],
        ["alert", "assets/audio/sfx_alert.wav", 0.45],
        ["trap", "assets/audio/sfx_trap.wav", 0.55],
        ["victory", "assets/audio/sfx_victory.wav", 0.6],
        ["gameover", "assets/audio/sfx_gameover.wav", 0.55]
      ];
      for (const [name, src, volume] of sfxConfig) {
        this.sfx[name] = new import_howler.Howl({
          src: [src],
          volume,
          preload: true
        });
      }
    }
    /**
     * Attempt to start BGM immediately (e.g. on title screen boot).
     * If the browser blocks autoplay until a user gesture, arms one-shot
     * pointer/key listeners so BGM starts cleanly on the first interaction.
     */
    startTitleBgm() {
      this.init();
      this.bgmDesired = true;
      if (this.isBgmPlaying()) {
        this.removeUnlockListeners();
        return;
      }
      this.attachUnlockListeners();
      const ctx = import_howler.Howler.ctx;
      if (ctx && ctx.state === "suspended") {
        try {
          const resumePromise = ctx.resume();
          if (resumePromise && typeof resumePromise.then === "function") {
            void resumePromise.then(() => {
              if (import_howler.Howler.ctx?.state === "running") {
                this.unlocked = true;
                this.removeUnlockListeners();
                if (this.bgmDesired && !this.isBgmPlaying()) {
                  this.playBgmOnce();
                }
              }
            }).catch(() => {
            });
          }
        } catch {
        }
        return;
      }
      this.playBgmOnce();
    }
    unlockAndStartBgm() {
      this.init();
      this.unlocked = true;
      this.bgmDesired = true;
      const ctx = import_howler.Howler.ctx;
      if (ctx && ctx.state === "suspended") {
        try {
          const resumePromise = ctx.resume();
          if (resumePromise && typeof resumePromise.then === "function") {
            void resumePromise.then(() => {
              if (this.bgmDesired && !this.isBgmPlaying()) {
                this.playBgmOnce();
              }
            }).catch(() => {
            });
          }
        } catch {
        }
      }
      if (!this.isBgmPlaying()) {
        this.playBgmOnce();
      } else {
        this.removeUnlockListeners();
      }
    }
    playBgmOnce() {
      if (!this.bgm || !this.bgmDesired) return;
      if (this.isBgmPlaying() || this.bgmPlayPending) return;
      const loadState = typeof this.bgm.state === "function" ? this.bgm.state() : "loaded";
      if (loadState === "loading") {
        this.bgmPlayPending = true;
        this.bgm.once("load", () => {
          this.bgmPlayPending = false;
          if (!this.bgmDesired || this.isBgmPlaying()) return;
          const ctx = import_howler.Howler.ctx;
          if (ctx && ctx.state === "suspended") {
            this.attachUnlockListeners();
            return;
          }
          this.playBgmOnce();
        });
        return;
      }
      this.bgmPlayPending = true;
      const id = this.bgm.play();
      if (typeof id === "number") {
        this.bgmSoundId = id;
      }
    }
    attachUnlockListeners() {
      if (this.unlockListenersAttached || typeof window === "undefined") return;
      this.unlockListenersAttached = true;
      window.addEventListener("pointerdown", this.handleFirstGesture, { capture: true, passive: true });
      window.addEventListener("keydown", this.handleFirstGesture, { capture: true, passive: true });
      window.addEventListener("touchstart", this.handleFirstGesture, { capture: true, passive: true });
    }
    removeUnlockListeners() {
      if (!this.unlockListenersAttached || typeof window === "undefined") return;
      this.unlockListenersAttached = false;
      window.removeEventListener("pointerdown", this.handleFirstGesture, true);
      window.removeEventListener("keydown", this.handleFirstGesture, true);
      window.removeEventListener("touchstart", this.handleFirstGesture, true);
    }
    isBgmPlaying() {
      if (!this.bgm) return false;
      return this.bgmSoundId !== null ? this.bgm.playing(this.bgmSoundId) : this.bgm.playing();
    }
    isUnlocked() {
      return this.unlocked;
    }
    play(name) {
      if (!this.unlocked || this.muted) return;
      const sound = this.sfx[name];
      if (sound) {
        sound.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.bgmDesired && !this.isBgmPlaying()) {
        this.unlockAndStartBgm();
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    dispose() {
      this.removeUnlockListeners();
    }
  };

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_STATS = {
    clears: 0,
    bestTurn: null,
    muted: false
  };
  async function loadSavedStats() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        const data = await Promise.race([
          pfStorage.get("neon_invasion_stats", DEFAULT_STATS),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        if (data) {
          return { ...DEFAULT_STATS, ...data };
        }
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem("neon_invasion_stats");
      if (raw) {
        return { ...DEFAULT_STATS, ...JSON.parse(raw) };
      }
    } catch {
      const rawMem = memoryFallback.get("neon_invasion_stats");
      if (rawMem) {
        try {
          return { ...DEFAULT_STATS, ...JSON.parse(rawMem) };
        } catch {
        }
      }
    }
    return { ...DEFAULT_STATS };
  }
  async function saveStats(stats) {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        await pfStorage.set("neon_invasion_stats", stats);
        return;
      }
    } catch {
    }
    const serialized = JSON.stringify(stats);
    try {
      window.localStorage.setItem("neon_invasion_stats", serialized);
    } catch {
      memoryFallback.set("neon_invasion_stats", serialized);
    }
  }

  // src/scene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/fireworks.ts
  var NEON_PALETTE = [
    "#5cff2e",
    // neon green
    "#5cf2e8",
    // neon cyan
    "#ff5ca8",
    // neon pink
    "#ffe047",
    // neon gold
    "#b97cff"
    // neon purple
  ];
  var VictoryFireworks = class {
    canvas;
    ctx;
    particles = [];
    flashes = [];
    active = false;
    spawnElapsed = 0;
    nextSpawnDelay = 0.42;
    burstCount = 0;
    dpr = 1;
    width = 0;
    height = 0;
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.resize();
    }
    resize() {
      if (!this.canvas) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    start() {
      this.resize();
      this.particles = [];
      this.flashes = [];
      this.active = true;
      this.spawnElapsed = 0;
      this.nextSpawnDelay = 0.42;
      this.burstCount = 0;
      this.spawnBurst(this.width * 0.22, this.height * 0.28);
      this.spawnBurst(this.width * 0.78, this.height * 0.26);
      this.spawnBurst(this.width * 0.5, this.height * 0.16);
    }
    stop() {
      this.active = false;
      this.particles = [];
      this.flashes = [];
      if (this.ctx && this.canvas) {
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
    }
    update(deltaMs) {
      if (!this.ctx || !this.canvas) return;
      if (!this.active && this.particles.length === 0 && this.flashes.length === 0) {
        return;
      }
      const dt = Math.min(0.05, Math.max(1e-3, deltaMs / 1e3));
      if (this.active) {
        this.spawnElapsed += dt;
        if (this.spawnElapsed >= this.nextSpawnDelay) {
          this.spawnElapsed = 0;
          this.nextSpawnDelay = 0.36 + Math.random() * 0.24;
          this.spawnFramedBurst();
          if (this.burstCount % 3 === 0) {
            this.spawnFramedBurst();
          }
        }
      }
      const drag = Math.pow(0.18, dt);
      const gravity = 115;
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        const f = this.flashes[i];
        f.life -= dt;
        if (f.life <= 0) {
          this.flashes.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) {
          p.trail.shift();
        }
        p.vx *= drag;
        p.vy = p.vy * drag + gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      this.render();
    }
    spawnFramedBurst() {
      const w = this.width || window.innerWidth;
      const h = this.height || window.innerHeight;
      const zone = this.burstCount % 4;
      let cx;
      let cy;
      if (zone === 0) {
        cx = w * (0.08 + Math.random() * 0.2);
        cy = h * (0.16 + Math.random() * 0.68);
      } else if (zone === 1) {
        cx = w * (0.72 + Math.random() * 0.2);
        cy = h * (0.16 + Math.random() * 0.68);
      } else if (zone === 2) {
        cx = w * (0.18 + Math.random() * 0.64);
        cy = h * (0.1 + Math.random() * 0.16);
      } else {
        cx = w * (0.18 + Math.random() * 0.64);
        cy = h * (0.76 + Math.random() * 0.14);
      }
      this.spawnBurst(cx, cy);
    }
    spawnBurst(cx, cy) {
      const primary = NEON_PALETTE[this.burstCount % NEON_PALETTE.length];
      const secondary = NEON_PALETTE[(this.burstCount + 2) % NEON_PALETTE.length];
      this.burstCount++;
      this.flashes.push({
        x: cx,
        y: cy,
        color: primary,
        radius: 44 + Math.random() * 24,
        life: 0.28,
        maxLife: 0.28
      });
      const outerCount = 20;
      const baseSpeed = 135 + Math.random() * 75;
      for (let i = 0; i < outerCount; i++) {
        const angle = Math.PI * 2 * i / outerCount + (Math.random() - 0.5) * 0.18;
        const speed = baseSpeed * (0.78 + Math.random() * 0.36);
        const maxLife = 0.95 + Math.random() * 0.45;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? secondary : primary,
          size: 2.6 + Math.random() * 1.8,
          life: maxLife,
          maxLife,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: []
        });
      }
      const innerCount = 10;
      const innerSpeed = baseSpeed * 0.5;
      for (let i = 0; i < innerCount; i++) {
        const angle = Math.PI * 2 * i / innerCount + 0.16;
        const speed = innerSpeed * (0.8 + Math.random() * 0.35);
        const maxLife = 0.72 + Math.random() * 0.32;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: "#ffe047",
          size: 2 + Math.random() * 1.4,
          life: maxLife,
          maxLife,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: []
        });
      }
    }
    render() {
      if (!this.ctx || !this.canvas) return;
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const f of this.flashes) {
        const p = 1 - f.life / f.maxLife;
        const alpha = (1 - p) * 0.55;
        const r = f.radius * (0.35 + p * 0.9);
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.35, f.color);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.lineCap = "round";
      for (const p of this.particles) {
        const lifeRatio = Math.max(0, p.life / p.maxLife);
        const twinkle = lifeRatio < 0.45 ? 0.55 + 0.45 * Math.sin((1 - lifeRatio) * 38 + p.twinklePhase) : 1;
        const alpha = Math.min(1, lifeRatio * 1.35) * twinkle;
        if (p.trail.length >= 2) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 1.15;
          ctx.globalAlpha = alpha * 0.55;
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha * 0.45;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.46, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // src/puzzle.ts
  var ALL_ROOMS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  var ALL_ROADS = [
    // Horizontal
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
    [7, 8],
    [8, 9],
    // Vertical
    [1, 4],
    [2, 5],
    [3, 6],
    [4, 7],
    [5, 8],
    [6, 9]
  ];
  var NEIGHBORS = {
    1: [2, 4],
    2: [1, 3, 5],
    3: [2, 6],
    4: [1, 5, 7],
    5: [2, 4, 6, 8],
    6: [3, 5, 9],
    7: [4, 8],
    8: [5, 7, 9],
    9: [6, 8]
  };
  function roadKey(a, b) {
    return a < b ? `${a}-${b}` : `${b}-${a}`;
  }
  function getNeighbors(room) {
    return NEIGHBORS[room];
  }
  function roomToGrid(room) {
    const idx = room - 1;
    return { row: Math.floor(idx / 3), col: idx % 3 };
  }
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function findShortestPath(start, goal) {
    if (start === goal) return [start];
    const queue = [[start]];
    const visited = /* @__PURE__ */ new Set([start]);
    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      const neighbors = shuffle(NEIGHBORS[curr]);
      for (const next of neighbors) {
        if (next === goal) {
          return [...path, next];
        }
        if (!visited.has(next)) {
          visited.add(next);
          queue.push([...path, next]);
        }
      }
    }
    return [start];
  }
  function getSafeReachableRooms(start, traps) {
    const visited = /* @__PURE__ */ new Set([start]);
    const queue = [start];
    const reachable = [];
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const next of NEIGHBORS[curr]) {
        if (visited.has(next)) continue;
        if (traps.has(roadKey(curr, next))) continue;
        visited.add(next);
        reachable.push(next);
        queue.push(next);
      }
    }
    return reachable;
  }
  function findShortestPathAvoidingTraps(start, goal, traps) {
    if (start === goal) return [start];
    const queue = [[start]];
    const visited = /* @__PURE__ */ new Set([start]);
    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      const neighbors = shuffle(NEIGHBORS[curr]);
      for (const next of neighbors) {
        if (traps.has(roadKey(curr, next))) continue;
        if (next === goal) {
          return [...path, next];
        }
        if (!visited.has(next)) {
          visited.add(next);
          queue.push([...path, next]);
        }
      }
    }
    return null;
  }
  function findMinTrapPath(start, goal, traps) {
    if (start === goal) return [start];
    const dist = /* @__PURE__ */ new Map();
    const parent = /* @__PURE__ */ new Map();
    const unvisited = new Set(ALL_ROOMS);
    for (const r of ALL_ROOMS) {
      dist.set(r, r === start ? 0 : Infinity);
    }
    while (unvisited.size > 0) {
      let curr = null;
      let bestDist = Infinity;
      for (const r of unvisited) {
        const d = dist.get(r);
        if (d < bestDist) {
          bestDist = d;
          curr = r;
        }
      }
      if (curr === null || bestDist === Infinity || curr === goal) break;
      unvisited.delete(curr);
      const neighbors = shuffle(NEIGHBORS[curr]);
      for (const next of neighbors) {
        if (!unvisited.has(next)) continue;
        const weight = traps.has(roadKey(curr, next)) ? 100 : 1;
        const alt = bestDist + weight;
        if (alt < dist.get(next)) {
          dist.set(next, alt);
          parent.set(next, curr);
        }
      }
    }
    if (!parent.has(goal)) {
      return findShortestPath(start, goal);
    }
    const path = [goal];
    let step = goal;
    while (step !== void 0 && step !== start) {
      step = parent.get(step);
      if (step !== void 0) {
        path.push(step);
      }
    }
    path.reverse();
    return path[0] === start ? path : findShortestPath(start, goal);
  }
  var TURN1_MAX_SOLUTION_OPS = 3;
  var MAX_TURN1_GENERATION_ATTEMPTS = 256;
  function buildRandomInitialState(screen) {
    const rooms = shuffle(ALL_ROOMS);
    const characters = [];
    let nextCharSeq = 1;
    rooms.forEach((room, idx) => {
      const isAlien = idx === 0;
      characters.push({
        id: `c_${nextCharSeq++}`,
        kind: isAlien ? "alien" : "human",
        room,
        alerted: false,
        newlyBorn: false,
        targetRoom: null,
        initialTargetRoom: null,
        route: [room],
        initialRoute: [room],
        alienOrder: 0,
        redirectedThisTurn: false
      });
    });
    characters.sort((a, b) => a.room - b.room);
    const state = {
      mode: "invasion",
      turn: 1,
      maxTurns: 4,
      phase: "thinking",
      screen,
      outcome: "none",
      operationsUsed: 0,
      maxOperations: 10,
      characters,
      blockedRoads: /* @__PURE__ */ new Set(),
      traps: /* @__PURE__ */ new Set(),
      nextCharSeq
    };
    assignTurnDestinations(state);
    return state;
  }
  var SURVIVAL_INITIAL_HUMANS = 3;
  var MAX_SURVIVAL_GENERATION_ATTEMPTS = 64;
  function buildRandomSurvivalInitialState(screen) {
    const rooms = shuffle(ALL_ROOMS);
    const characters = [];
    let nextCharSeq = 1;
    rooms.forEach((room, idx) => {
      const isHuman = idx < SURVIVAL_INITIAL_HUMANS;
      characters.push({
        id: `c_${nextCharSeq++}`,
        kind: isHuman ? "human" : "alien",
        room,
        alerted: isHuman,
        // Humans start in alert mode in Survival Strategy
        newlyBorn: false,
        targetRoom: null,
        initialTargetRoom: null,
        route: [room],
        initialRoute: [room],
        alienOrder: 0,
        redirectedThisTurn: false
      });
    });
    characters.sort((a, b) => a.room - b.room);
    const state = {
      mode: "survival",
      turn: 1,
      maxTurns: 3,
      phase: "thinking",
      screen,
      outcome: "none",
      operationsUsed: 0,
      maxOperations: 5,
      characters,
      blockedRoads: /* @__PURE__ */ new Set(),
      traps: /* @__PURE__ */ new Set(),
      nextCharSeq
    };
    assignTurnDestinations(state);
    return state;
  }
  function createSurvivalInitialState(screen) {
    const state = buildRandomSurvivalInitialState(screen);
    const totalAliens = 9 - SURVIVAL_INITIAL_HUMANS;
    for (let attempt = 0; attempt < MAX_SURVIVAL_GENERATION_ATTEMPTS; attempt++) {
      const pred = predictThinkingTurn(state);
      if (pred.eliminatedAlienIds.size < totalAliens) {
        return state;
      }
      assignTurnDestinations(state);
    }
    return state;
  }
  function createInitialPuzzleState(screen = "playing", mode = "invasion") {
    if (mode === "survival") {
      return createSurvivalInitialState(screen);
    }
    const state = buildRandomInitialState(screen);
    if (findTurn1Solution(state, TURN1_MAX_SOLUTION_OPS) !== null) {
      return state;
    }
    for (let attempt = 1; attempt < MAX_TURN1_GENERATION_ATTEMPTS; attempt++) {
      if (attempt % 32 === 0) {
        const reshuffled = buildRandomInitialState(screen);
        if (findTurn1Solution(reshuffled, TURN1_MAX_SOLUTION_OPS) !== null) {
          return reshuffled;
        }
      } else {
        assignTurnDestinations(state);
        if (findTurn1Solution(state, TURN1_MAX_SOLUTION_OPS) !== null) {
          return state;
        }
      }
    }
    state.blockedRoads.clear();
    for (const ch of state.characters) {
      const dest = ch.room % 9 + 1;
      ch.newlyBorn = false;
      ch.redirectedThisTurn = false;
      ch.targetRoom = dest;
      ch.initialTargetRoom = dest;
      ch.route = findShortestPath(ch.room, dest);
      ch.initialRoute = [...ch.route];
      ch.alienOrder = ch.kind === "alien" ? 1 : 0;
    }
    return state;
  }
  function assignTurnDestinations(state) {
    state.blockedRoads.clear();
    let alienOrderCounter = 1;
    const aliens = shuffle(state.characters.filter((c) => c.kind === "alien"));
    const alienOrderMap = /* @__PURE__ */ new Map();
    for (const al of aliens) {
      alienOrderMap.set(al.id, alienOrderCounter++);
    }
    for (const ch of state.characters) {
      ch.newlyBorn = false;
      ch.redirectedThisTurn = false;
      const candidates = ALL_ROOMS.filter((r) => r !== ch.room);
      let dest;
      let route;
      if (state.mode === "survival" && ch.kind === "alien" && state.traps.size > 0) {
        const safeDests = getSafeReachableRooms(ch.room, state.traps);
        if (safeDests.length > 0) {
          dest = safeDests[Math.floor(Math.random() * safeDests.length)];
          route = findShortestPathAvoidingTraps(ch.room, dest, state.traps) ?? findMinTrapPath(ch.room, dest, state.traps);
        } else {
          dest = candidates[Math.floor(Math.random() * candidates.length)];
          route = findMinTrapPath(ch.room, dest, state.traps);
        }
      } else {
        dest = candidates[Math.floor(Math.random() * candidates.length)];
        route = findShortestPath(ch.room, dest);
      }
      ch.targetRoom = dest;
      ch.initialTargetRoom = dest;
      ch.route = route;
      ch.initialRoute = [...route];
      ch.alienOrder = ch.kind === "alien" ? alienOrderMap.get(ch.id) ?? 1 : 0;
    }
  }
  function canBlockRoad(state, key) {
    if (state.phase !== "thinking" || state.screen !== "playing") {
      return { ok: false };
    }
    if (state.blockedRoads.has(key)) {
      return { ok: false, reason: "\u5C01\u9396\u6E08\u307F\u3067\u3059" };
    }
    if (state.operationsUsed >= state.maxOperations) {
      return { ok: false, reason: `\u64CD\u4F5C\u56DE\u6570\u304C\u4E0A\u9650\uFF08${state.maxOperations}\u56DE\uFF09\u3067\u3059` };
    }
    return { ok: true };
  }
  function blockRoad(state, key) {
    const check = canBlockRoad(state, key);
    if (!check.ok) return check;
    state.blockedRoads.add(key);
    state.operationsUsed += 1;
    return { ok: true };
  }
  function unblockRoad(state, key) {
    if (state.phase !== "thinking" || state.screen !== "playing") {
      return { ok: false };
    }
    if (!state.blockedRoads.has(key)) {
      return { ok: false };
    }
    state.blockedRoads.delete(key);
    state.operationsUsed = Math.max(0, state.operationsUsed - 1);
    return { ok: true };
  }
  function toggleRoadBlock(state, key) {
    if (state.phase !== "thinking" || state.screen !== "playing") {
      return { ok: false, blocked: state.blockedRoads.has(key) };
    }
    if (state.blockedRoads.has(key)) {
      const res2 = unblockRoad(state, key);
      return { ok: res2.ok, blocked: !res2.ok, reason: res2.reason };
    }
    const res = blockRoad(state, key);
    return { ok: res.ok, blocked: res.ok, reason: res.reason };
  }
  function routesEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }
  function isRoutePrefix(prefix, fullRoute) {
    if (!fullRoute || prefix.length === 0 || prefix.length > fullRoute.length) return false;
    for (let i = 0; i < prefix.length; i++) {
      if (prefix[i] !== fullRoute[i]) return false;
    }
    return true;
  }
  function isValidRoute(route, startRoom, targetRoom) {
    if (route.length < 2) return false;
    if (route[0] !== startRoom) return false;
    if (targetRoom !== void 0 && route[route.length - 1] !== targetRoom) return false;
    for (let i = 0; i < route.length - 1; i++) {
      if (!NEIGHBORS[route[i]]?.includes(route[i + 1])) {
        return false;
      }
    }
    return true;
  }
  function findBestBridgePath(from, to, avoidRooms, scoreCandidate) {
    if (from === to) return [from];
    const queue = [[from]];
    const visited = /* @__PURE__ */ new Set([from]);
    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      const neighbors = [...NEIGHBORS[curr]].sort((a, b) => {
        const avoidA = avoidRooms.has(a) && a !== to ? 1 : 0;
        const avoidB = avoidRooms.has(b) && b !== to ? 1 : 0;
        if (avoidA !== avoidB) return avoidA - avoidB;
        if (scoreCandidate) {
          const diff = scoreCandidate(a) - scoreCandidate(b);
          if (Math.abs(diff) > 1e-4) return diff;
        }
        return a - b;
      });
      for (const next of neighbors) {
        if (next === to) {
          return [...path, next];
        }
        if (!visited.has(next)) {
          visited.add(next);
          queue.push([...path, next]);
        }
      }
    }
    return [from];
  }
  function advanceDragPath(currentPath, hoveredRoom, startRoom, scoreCandidate) {
    let path = currentPath.length > 0 && currentPath[0] === startRoom ? [...currentPath] : [startRoom];
    const lastRoom = path[path.length - 1];
    if (hoveredRoom === lastRoom) {
      return path;
    }
    if (hoveredRoom === startRoom) {
      return [startRoom];
    }
    const existingIdx = path.indexOf(hoveredRoom);
    if (existingIdx !== -1) {
      return path.slice(0, existingIdx + 1);
    }
    if (NEIGHBORS[lastRoom].includes(hoveredRoom)) {
      path.push(hoveredRoom);
      return path;
    }
    const avoid = new Set(path);
    const bridge = findBestBridgePath(lastRoom, hoveredRoom, avoid, scoreCandidate);
    for (let i = 1; i < bridge.length; i++) {
      const step = bridge[i];
      const idx = path.indexOf(step);
      if (idx !== -1) {
        path = path.slice(0, idx + 1);
      } else {
        path.push(step);
      }
    }
    return path;
  }
  function getControllableKind(mode) {
    return mode === "survival" ? null : "alien";
  }
  function redirectUnit(state, charId, expectedKind, newTarget, customRoute) {
    if (state.phase !== "thinking" || state.screen !== "playing") {
      return { ok: false };
    }
    const unit = state.characters.find((c) => c.id === charId && c.kind === expectedKind);
    if (!unit) return { ok: false };
    if (newTarget === unit.room) {
      return { ok: false, reason: "\u4ECA\u3044\u308B\u90E8\u5C4B\u306F\u6307\u5B9A\u3067\u304D\u307E\u305B\u3093" };
    }
    if (customRoute !== void 0 && !isValidRoute(customRoute, unit.room, newTarget)) {
      return { ok: false, reason: "\u7121\u52B9\u306A\u79FB\u52D5\u7D4C\u8DEF\u3067\u3059" };
    }
    const initialTarget = unit.initialTargetRoom ?? unit.targetRoom;
    const initialRoute = unit.initialRoute;
    let nextRoute;
    if (customRoute !== void 0) {
      nextRoute = [...customRoute];
    } else if (initialTarget !== null && newTarget === initialTarget && initialRoute && initialRoute[0] === unit.room && initialRoute[initialRoute.length - 1] === newTarget) {
      nextRoute = [...initialRoute];
    } else {
      nextRoute = findShortestPath(unit.room, newTarget);
    }
    if (customRoute !== void 0) {
      if (newTarget === unit.targetRoom && routesEqual(nextRoute, unit.route)) {
        return { ok: false, reason: "\u3059\u3067\u306B\u540C\u3058\u7D4C\u8DEF\u306B\u6307\u5B9A\u6E08\u307F\u3067\u3059" };
      }
    } else if (newTarget === unit.targetRoom) {
      return { ok: false, reason: "\u3059\u3067\u306B\u884C\u304D\u5148\u306B\u6307\u5B9A\u6E08\u307F\u3067\u3059" };
    }
    const wasRedirected = unit.redirectedThisTurn || initialTarget !== null && (unit.targetRoom !== initialTarget || initialRoute !== void 0 && !routesEqual(unit.route, initialRoute));
    const willBeRedirected = initialTarget !== null && (newTarget !== initialTarget || initialRoute !== void 0 && !routesEqual(nextRoute, initialRoute));
    const opDelta = (willBeRedirected ? 1 : 0) - (wasRedirected ? 1 : 0);
    if (opDelta > 0 && state.operationsUsed + opDelta > state.maxOperations) {
      return { ok: false, reason: `\u64CD\u4F5C\u56DE\u6570\u304C\u4E0A\u9650\uFF08${state.maxOperations}\u56DE\uFF09\u3067\u3059` };
    }
    unit.targetRoom = newTarget;
    unit.route = nextRoute;
    unit.redirectedThisTurn = willBeRedirected;
    state.operationsUsed = Math.max(0, state.operationsUsed + opDelta);
    return { ok: true, opDelta };
  }
  function redirectAlien(state, alienId, newTarget, customRoute) {
    if (state.mode === "survival") {
      return { ok: false };
    }
    return redirectUnit(state, alienId, "alien", newTarget, customRoute);
  }
  function getEffectiveHumanRoute(ch, blockedRoads) {
    if (ch.route.length <= 1) {
      return { reachableRoute: [ch.room], blockedTail: [], effectiveRoom: ch.room };
    }
    let currentRoom = ch.room;
    const reachableRoute = [currentRoom];
    for (let i = 1; i < ch.route.length; i++) {
      const nextRoom = ch.route[i];
      const key = roadKey(currentRoom, nextRoom);
      if (blockedRoads.has(key)) {
        return {
          reachableRoute,
          blockedTail: ch.route.slice(i - 1),
          effectiveRoom: currentRoom
        };
      }
      reachableRoute.push(nextRoom);
      currentRoom = nextRoom;
    }
    return {
      reachableRoute,
      blockedTail: [],
      effectiveRoom: currentRoom
    };
  }
  function predictThinkingTurn(state) {
    const humanEffectiveRooms = /* @__PURE__ */ new Map();
    const alienEffectiveRooms = /* @__PURE__ */ new Map();
    const eliminatedAlienIds = /* @__PURE__ */ new Set();
    const birthRooms = /* @__PURE__ */ new Set();
    const breedingHumanIds = /* @__PURE__ */ new Set();
    const roadblocksAffectHumans = true;
    const roadblocksAffectAliens = false;
    const simTraps = new Set(state.traps);
    const humans = state.characters.filter((c) => c.kind === "human");
    const aliens = state.characters.filter((c) => c.kind === "alien").sort((a, b) => a.alienOrder - b.alienOrder);
    const humanRunners = humans.map((h) => ({
      ch: h,
      currentRoom: h.room,
      stopped: false,
      placedTrapThisTurn: false
    }));
    const alienRunners = aliens.map((al) => ({
      ch: al,
      currentRoom: al.room,
      stopped: false,
      eliminated: false
    }));
    const maxSteps = Math.max(
      0,
      ...humans.map((h) => Math.max(0, h.route.length - 1)),
      ...aliens.map((al) => Math.max(0, al.route.length - 1))
    );
    for (let stepIdx = 0; stepIdx < maxSteps; stepIdx++) {
      for (const hr of humanRunners) {
        if (hr.stopped || stepIdx + 1 >= hr.ch.route.length) continue;
        const nextRoom = hr.ch.route[stepIdx + 1];
        const key = roadKey(hr.currentRoom, nextRoom);
        if (roadblocksAffectHumans && state.blockedRoads.has(key)) {
          hr.stopped = true;
          continue;
        }
        if (hr.ch.alerted && !hr.placedTrapThisTurn) {
          hr.placedTrapThisTurn = true;
          simTraps.add(key);
        }
        hr.currentRoom = nextRoom;
      }
      for (const ar of alienRunners) {
        if (ar.eliminated || ar.stopped || stepIdx + 1 >= ar.ch.route.length) continue;
        const nextRoom = ar.ch.route[stepIdx + 1];
        const key = roadKey(ar.currentRoom, nextRoom);
        if (roadblocksAffectAliens && state.blockedRoads.has(key)) {
          ar.stopped = true;
          continue;
        }
        if (simTraps.has(key)) {
          simTraps.delete(key);
          ar.eliminated = true;
          eliminatedAlienIds.add(ar.ch.id);
          continue;
        }
        ar.currentRoom = nextRoom;
      }
    }
    for (const hr of humanRunners) {
      humanEffectiveRooms.set(hr.ch.id, hr.currentRoom);
    }
    for (const ar of alienRunners) {
      if (!ar.eliminated) {
        alienEffectiveRooms.set(ar.ch.id, ar.currentRoom);
      }
    }
    for (const room of ALL_ROOMS) {
      const roomHumans = humans.filter((h) => humanEffectiveRooms.get(h.id) === room);
      const roomAlienCount = aliens.filter(
        (al) => !eliminatedAlienIds.has(al.id) && alienEffectiveRooms.get(al.id) === room
      ).length;
      if (roomAlienCount === 0 && roomHumans.length === 2) {
        birthRooms.add(room);
        for (const h of roomHumans) {
          breedingHumanIds.add(h.id);
        }
      }
    }
    return {
      humanEffectiveRooms,
      alienEffectiveRooms,
      eliminatedAlienIds,
      birthRooms,
      breedingHumanIds
    };
  }
  function resolveMovementPhase(state) {
    state.phase = "moving";
    const roadblocksAffectHumans = true;
    const roadblocksAffectAliens = false;
    const humans = state.characters.filter((c) => c.kind === "human");
    const aliens = state.characters.filter((c) => c.kind === "alien").sort((a, b) => a.alienOrder - b.alienOrder);
    const humanRunners = humans.map((h) => ({
      ch: h,
      steps: [],
      currentRoom: h.room,
      stopped: false,
      placedTrapThisTurn: false
    }));
    const alienRunners = aliens.map((al) => ({
      ch: al,
      steps: [],
      currentRoom: al.room,
      stopped: false,
      eliminated: false
    }));
    const eliminatedIds = /* @__PURE__ */ new Set();
    const maxSteps = Math.max(
      0,
      ...humans.map((h) => Math.max(0, h.route.length - 1)),
      ...aliens.map((al) => Math.max(0, al.route.length - 1))
    );
    for (let stepIdx = 0; stepIdx < maxSteps; stepIdx++) {
      for (const hr of humanRunners) {
        if (hr.stopped || stepIdx + 1 >= hr.ch.route.length) continue;
        const nextRoom = hr.ch.route[stepIdx + 1];
        const key = roadKey(hr.currentRoom, nextRoom);
        if (roadblocksAffectHumans && state.blockedRoads.has(key)) {
          hr.steps.push({ from: hr.currentRoom, to: nextRoom, blocked: true });
          hr.stopped = true;
          continue;
        }
        let placedTrapOn;
        if (hr.ch.alerted && !hr.placedTrapThisTurn) {
          hr.placedTrapThisTurn = true;
          if (!state.traps.has(key)) {
            state.traps.add(key);
            placedTrapOn = key;
          }
        }
        hr.steps.push({ from: hr.currentRoom, to: nextRoom, blocked: false, placedTrapOn });
        hr.currentRoom = nextRoom;
      }
      for (const ar of alienRunners) {
        if (ar.eliminated || ar.stopped || stepIdx + 1 >= ar.ch.route.length) continue;
        const nextRoom = ar.ch.route[stepIdx + 1];
        const key = roadKey(ar.currentRoom, nextRoom);
        if (roadblocksAffectAliens && state.blockedRoads.has(key)) {
          ar.steps.push({ from: ar.currentRoom, to: nextRoom, blocked: true });
          ar.stopped = true;
          continue;
        }
        if (state.traps.has(key)) {
          state.traps.delete(key);
          ar.steps.push({ from: ar.currentRoom, to: nextRoom, triggeredTrapOn: key });
          ar.eliminated = true;
          eliminatedIds.add(ar.ch.id);
          continue;
        }
        ar.steps.push({ from: ar.currentRoom, to: nextRoom });
        ar.currentRoom = nextRoom;
      }
    }
    const humanPlans = humanRunners.map((hr) => {
      hr.ch.room = hr.currentRoom;
      return {
        charId: hr.ch.id,
        steps: hr.steps,
        finalRoom: hr.currentRoom
      };
    });
    const alienPlans = alienRunners.map((ar) => {
      ar.ch.room = ar.currentRoom;
      return {
        charId: ar.ch.id,
        alienOrder: ar.ch.alienOrder,
        steps: ar.steps,
        finalRoom: ar.currentRoom,
        eliminated: ar.eliminated
      };
    });
    if (eliminatedIds.size > 0) {
      state.characters = state.characters.filter((c) => !eliminatedIds.has(c.id));
    }
    return { humanPlans, alienPlans };
  }
  function evaluateResultPhase(state) {
    state.phase = "result";
    const invadedRooms = [];
    const convertedCharIds = [];
    const newlyAlertedIds = [];
    const birthRooms = [];
    const bornCharIds = [];
    for (const room of ALL_ROOMS) {
      const occupants = state.characters.filter((c) => c.room === room);
      const aliens = occupants.filter((c) => c.kind === "alien");
      const humans = occupants.filter((c) => c.kind === "human");
      if (aliens.length > 0 && humans.length > 0 && aliens.length >= humans.length) {
        invadedRooms.push(room);
        for (const h of humans) {
          h.kind = "alien";
          h.alerted = false;
          h.targetRoom = null;
          h.initialTargetRoom = null;
          h.route = [room];
          h.initialRoute = [room];
          convertedCharIds.push(h.id);
        }
      }
      if (aliens.length === 0 && humans.length === 2) {
        birthRooms.push(room);
      }
    }
    if (invadedRooms.length > 0) {
      const adjacentToInvasion = /* @__PURE__ */ new Set();
      for (const r of invadedRooms) {
        for (const nb of getNeighbors(r)) {
          adjacentToInvasion.add(nb);
        }
      }
      for (const ch of state.characters) {
        if (ch.kind === "human" && adjacentToInvasion.has(ch.room) && !ch.alerted) {
          ch.alerted = true;
          newlyAlertedIds.push(ch.id);
        }
      }
    }
    for (const room of birthRooms) {
      const newHuman = {
        id: `c_${state.nextCharSeq++}`,
        kind: "human",
        room,
        alerted: false,
        newlyBorn: true,
        targetRoom: null,
        initialTargetRoom: null,
        route: [room],
        initialRoute: [room],
        alienOrder: 0,
        redirectedThisTurn: false
      };
      state.characters.push(newHuman);
      bornCharIds.push(newHuman.id);
    }
    const humansRemaining = state.characters.filter((c) => c.kind === "human").length;
    const aliensRemaining = state.characters.filter((c) => c.kind === "alien").length;
    let outcome = "none";
    if (state.mode === "survival") {
      if (humansRemaining === 0) {
        outcome = "defeat";
      } else if (aliensRemaining === 0) {
        outcome = "victory";
      } else if (state.turn >= state.maxTurns) {
        outcome = humansRemaining > aliensRemaining ? "victory" : "defeat";
      }
    } else {
      if (humansRemaining === 0) {
        outcome = "victory";
      } else if (state.turn >= state.maxTurns) {
        outcome = "defeat";
      }
    }
    return {
      invadedRooms,
      convertedCharIds,
      newlyAlertedIds,
      birthRooms,
      bornCharIds,
      humansRemaining,
      aliensRemaining,
      outcome
    };
  }
  var ALL_ROAD_KEYS = ALL_ROADS.map(([a, b]) => roadKey(a, b));
  var ROAD_INDEX_BY_KEY = new Map(
    ALL_ROAD_KEYS.map((key, idx) => [key, idx])
  );
  function collectBitMasks(bits, size) {
    const masks = [];
    function dfs(startIdx, remaining, mask) {
      if (remaining === 0) {
        masks.push(mask);
        return;
      }
      const limit = bits.length - remaining;
      for (let i = startIdx; i <= limit; i++) {
        dfs(i + 1, remaining - 1, mask | bits[i]);
      }
    }
    if (size <= bits.length) {
      dfs(0, size, 0);
    }
    return masks;
  }
  function maskToRoadKeys(mask) {
    const keys = [];
    for (let i = 0; i < ALL_ROAD_KEYS.length; i++) {
      if ((mask & 1 << i) !== 0) {
        keys.push(ALL_ROAD_KEYS[i]);
      }
    }
    return keys;
  }
  function findTurn1Solution(state, maxOps = 3) {
    const budget = Math.min(maxOps, state.maxOperations - state.operationsUsed);
    if (budget < 0) return null;
    const humans = state.characters.filter((c) => c.kind === "human");
    const aliens = state.characters.filter((c) => c.kind === "alien");
    if (aliens.length !== 1 || state.traps.size > 0 || state.blockedRoads.size > 0 || humans.some((h) => h.alerted)) {
      return null;
    }
    const alien = aliens[0];
    const initialAlienTarget = alien.targetRoom ?? alien.initialTargetRoom ?? alien.room;
    if (initialAlienTarget === alien.room && budget === 0) {
      return null;
    }
    let activeMask = 0;
    const compiledHumans = humans.map((h) => {
      const route = h.route.length > 0 ? h.route : [h.room];
      const edgeBits = [];
      for (let i = 0; i < route.length - 1; i++) {
        const idx = ROAD_INDEX_BY_KEY.get(roadKey(route[i], route[i + 1]));
        if (idx !== void 0) {
          const bit = 1 << idx;
          edgeBits.push(bit);
          activeMask |= bit;
        } else {
          edgeBits.push(0);
        }
      }
      return { route, edgeBits };
    });
    const activeBits = [];
    for (let i = 0; i < ALL_ROAD_KEYS.length; i++) {
      if ((activeMask & 1 << i) !== 0) {
        activeBits.push(1 << i);
      }
    }
    const counts = new Int32Array(10);
    const evalCache = /* @__PURE__ */ new Map();
    const evaluateMask = (mask) => {
      const cached = evalCache.get(mask);
      if (cached) return cached;
      counts.fill(0);
      for (let hIdx = 0; hIdx < compiledHumans.length; hIdx++) {
        const { route, edgeBits } = compiledHumans[hIdx];
        let finalRoom = route[route.length - 1];
        for (let i = 0; i < edgeBits.length; i++) {
          if ((mask & edgeBits[i]) !== 0) {
            finalRoom = route[i];
            break;
          }
        }
        counts[finalRoom]++;
      }
      let hasBreeding = false;
      for (let r = 1; r <= 9; r++) {
        if (counts[r] === 2) {
          hasBreeding = true;
          break;
        }
      }
      let res;
      if (hasBreeding) {
        res = { noRedirectWorks: false, redirectTarget: null };
      } else {
        const noRedirectWorks = initialAlienTarget !== alien.room && counts[initialAlienTarget] === 1;
        let redirectTarget = null;
        for (const r of ALL_ROOMS) {
          if (r !== alien.room && r !== initialAlienTarget && counts[r] === 1) {
            redirectTarget = r;
            break;
          }
        }
        res = { noRedirectWorks, redirectTarget };
      }
      evalCache.set(mask, res);
      return res;
    };
    const masksBySize = [];
    for (let totalOps = 0; totalOps <= budget; totalOps++) {
      if (totalOps >= 1) {
        const prevMasks = masksBySize[totalOps - 1] ?? [];
        for (const mask of prevMasks) {
          const res = evaluateMask(mask);
          if (res.redirectTarget !== null) {
            return {
              blockedRoads: maskToRoadKeys(mask),
              alienTarget: res.redirectTarget,
              opsUsed: totalOps
            };
          }
        }
      }
      const masks = collectBitMasks(activeBits, totalOps);
      masksBySize[totalOps] = masks;
      for (const mask of masks) {
        const res = evaluateMask(mask);
        if (res.noRedirectWorks) {
          return {
            blockedRoads: maskToRoadKeys(mask),
            alienTarget: null,
            opsUsed: totalOps
          };
        }
      }
    }
    return null;
  }

  // src/tutorial.ts
  var TUTORIAL_STEP_COUNT = 5;
  function makeChar(id, kind, room, route, opts = {}) {
    const targetRoom = route.length > 1 ? route[route.length - 1] : null;
    return {
      id,
      kind,
      room,
      alerted: opts.alerted ?? false,
      newlyBorn: false,
      targetRoom,
      initialTargetRoom: targetRoom,
      route: [...route],
      initialRoute: [...route],
      alienOrder: kind === "alien" ? opts.alienOrder ?? 1 : 0,
      redirectedThisTurn: false
    };
  }
  function createTutorialStepState(stepIndex) {
    const clamped = Math.max(0, Math.min(TUTORIAL_STEP_COUNT - 1, stepIndex));
    let activeRooms = [1, 2, 3];
    let maxTurns = 1;
    let maxOperations = 1;
    let characters = [];
    let tutorial;
    if (clamped === 0) {
      activeRooms = [1, 2, 3];
      maxTurns = 1;
      maxOperations = 0;
      characters = [
        makeChar("t1_alien", "alien", 1, [1, 2], { alienOrder: 1 }),
        makeChar("t1_human", "human", 3, [3, 2])
      ];
      tutorial = {
        stepIndex: 0,
        totalSteps: TUTORIAL_STEP_COUNT,
        title: "\u30EB\u30FC\u30EB\u2460 \u4FB5\u7565",
        instruction: "\u540C\u3058\u90E8\u5C4B\u3067\u300C\u5B87\u5B99\u4EBA \u2267 \u4EBA\u9593\u300D\u306B\u306A\u308B\u3068\u3001\u4EBA\u9593\u306F\u4FB5\u7565\u3055\u308C\u3066\u5B87\u5B99\u4EBA\u306B\u5909\u308F\u308A\u307E\u3059\u3002\u300C\u79FB\u52D5\u958B\u59CB\u300D\u3092\u62BC\u3057\u3066\u898B\u3066\u307F\u3088\u3046\uFF01",
        allowRoadBlock: false,
        allowAlienDrag: false,
        canStartMove: true,
        stepCompleted: false,
        allCompleted: false
      };
    } else if (clamped === 1) {
      activeRooms = [1, 2, 3];
      maxTurns = 2;
      maxOperations = 0;
      characters = [
        makeChar("t2_alien", "alien", 1, [1, 2], { alienOrder: 1 }),
        makeChar("t2_human_a", "human", 3, [3, 2]),
        makeChar("t2_human_b", "human", 2, [2, 3])
      ];
      tutorial = {
        stepIndex: 1,
        totalSteps: TUTORIAL_STEP_COUNT,
        title: "\u30EB\u30FC\u30EB\u2461 \u8B66\u6212\u30E2\u30FC\u30C9\u3068\u5730\u96F7",
        instruction: "\u4FB5\u7565\u3055\u308C\u305F\u90E8\u5C4B\u306E\u96A3\u306B\u3044\u308B\u4EBA\u9593\u306F\u300C\u8B66\u6212\u30E2\u30FC\u30C9\uFF08\uFF01\uFF09\u300D\u306B\u306A\u308A\u307E\u3059\u3002\u307E\u305A\u306F\u300C\u79FB\u52D5\u958B\u59CB\u300D\u3067\u4FB5\u7565\u3092\u8D77\u3053\u3057\u3066\u307F\u3088\u3046\uFF01",
        allowRoadBlock: false,
        allowAlienDrag: false,
        canStartMove: true,
        stepCompleted: false,
        allCompleted: false
      };
    } else if (clamped === 2) {
      activeRooms = [1, 2, 3];
      maxTurns = 1;
      maxOperations = 0;
      characters = [
        makeChar("t3_human_a", "human", 1, [1, 2]),
        makeChar("t3_human_b", "human", 3, [3, 2])
      ];
      tutorial = {
        stepIndex: 2,
        totalSteps: TUTORIAL_STEP_COUNT,
        title: "\u30EB\u30FC\u30EB\u2462 \u7E41\u6B96",
        instruction: "\u5B87\u5B99\u4EBA\u304C\u3044\u306A\u3044\u90E8\u5C4B\u306B\u4EBA\u9593\u304C2\u4EBA\u305D\u308D\u3046\u3068\u3001\u7E41\u6B96\u3057\u3066\u4EBA\u9593\u304C1\u4EBA\u5897\u3048\u307E\u3059\u3002\u300C\u79FB\u52D5\u958B\u59CB\u300D\u3092\u62BC\u3057\u3066\u307F\u3088\u3046\uFF01",
        allowRoadBlock: false,
        allowAlienDrag: false,
        canStartMove: true,
        stepCompleted: false,
        allCompleted: false
      };
    } else if (clamped === 3) {
      activeRooms = [1, 2];
      maxTurns = 1;
      maxOperations = 1;
      characters = [
        makeChar("t4_human", "human", 1, [1, 2]),
        makeChar("t4_alien", "alien", 2, [2, 1], { alienOrder: 1 })
      ];
      tutorial = {
        stepIndex: 3,
        totalSteps: TUTORIAL_STEP_COUNT,
        title: "\u30EB\u30FC\u30EB\u2463 \u9053\u306E\u5C01\u9396",
        instruction: "\u9053\u3092\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u5C01\u9396\u3067\u304D\u307E\u3059\u3002\u4EBA\u9593\u306F\u901A\u308C\u305A\u76F4\u524D\u306E\u90E8\u5C4B\u306B\u7559\u307E\u308A\u3001\u5B87\u5B99\u4EBA\u306F\u901A\u308C\u307E\u3059\uFF01\u5149\u3063\u3066\u3044\u308B\u9053\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3088\u3046\uFF01",
        highlightRoad: "1-2",
        allowRoadBlock: true,
        allowAlienDrag: false,
        canStartMove: false,
        stepCompleted: false,
        allCompleted: false
      };
    } else {
      activeRooms = [1, 2, 3];
      maxTurns = 1;
      maxOperations = 1;
      characters = [
        makeChar("t5_alien", "alien", 1, [1, 2], { alienOrder: 1 }),
        makeChar("t5_human", "human", 2, [2, 3])
      ];
      tutorial = {
        stepIndex: 4,
        totalSteps: TUTORIAL_STEP_COUNT,
        title: "\u30EB\u30FC\u30EB\u2464 \u5B87\u5B99\u4EBA\u306E\u64CD\u4F5C",
        instruction: "\u4FB5\u7565\u6226\u7565\u3067\u306F\u5B87\u5B99\u4EBA\u3092\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u884C\u304D\u5148\u3092\u5909\u3048\u3089\u308C\u307E\u3059\u3002\u5B87\u5B99\u4EBA\u3092\u300C\u90E8\u5C4B3\u300D\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3088\u3046\uFF01",
        highlightRoom: 3,
        allowRoadBlock: false,
        allowAlienDrag: true,
        canStartMove: false,
        stepCompleted: false,
        allCompleted: false
      };
    }
    return {
      mode: "tutorial",
      turn: 1,
      maxTurns,
      phase: "thinking",
      screen: "playing",
      outcome: "none",
      operationsUsed: 0,
      maxOperations,
      characters,
      blockedRoads: /* @__PURE__ */ new Set(),
      traps: /* @__PURE__ */ new Set(),
      nextCharSeq: 100,
      activeRooms,
      tutorial
    };
  }
  function refreshTutorialMeta(state) {
    const tut = state.tutorial;
    if (state.mode !== "tutorial" || !tut || tut.stepCompleted) return;
    if (tut.stepIndex === 3) {
      const blocked = state.blockedRoads.has("1-2");
      tut.canStartMove = blocked;
      tut.highlightRoad = blocked ? void 0 : "1-2";
      tut.instruction = blocked ? "\u5C01\u9396\u5B8C\u4E86\uFF01\u4EBA\u9593\u306F\u90E8\u5C4B1\u306B\u7559\u307E\u308A\u3001\u5B87\u5B99\u4EBA\u306F\u5C01\u9396\u3092\u901A\u904E\u3057\u307E\u3059\u3002\u300C\u79FB\u52D5\u958B\u59CB\u300D\u3092\u62BC\u3057\u3066\u78BA\u8A8D\u3057\u3088\u3046\uFF01" : "\u9053\u3092\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u5C01\u9396\u3067\u304D\u307E\u3059\u3002\u4EBA\u9593\u306F\u901A\u308C\u305A\u76F4\u524D\u306E\u90E8\u5C4B\u306B\u7559\u307E\u308A\u3001\u5B87\u5B99\u4EBA\u306F\u901A\u308C\u307E\u3059\uFF01\u5149\u3063\u3066\u3044\u308B\u9053\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3088\u3046\uFF01";
    } else if (tut.stepIndex === 4) {
      const alien = state.characters.find((c) => c.kind === "alien");
      const aimedAt3 = alien?.targetRoom === 3;
      tut.canStartMove = aimedAt3;
      tut.highlightRoom = aimedAt3 ? void 0 : 3;
      tut.instruction = aimedAt3 ? "\u3070\u3063\u3061\u308A\uFF01\u5B87\u5B99\u4EBA\u306E\u884C\u304D\u5148\u3092\u90E8\u5C4B3\u306B\u5909\u66F4\u3067\u304D\u307E\u3057\u305F\u3002\u300C\u79FB\u52D5\u958B\u59CB\u300D\u3067\u4FB5\u7565\u3057\u3088\u3046\uFF01" : "\u4FB5\u7565\u6226\u7565\u3067\u306F\u5B87\u5B99\u4EBA\u3092\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u884C\u304D\u5148\u3092\u5909\u3048\u3089\u308C\u307E\u3059\u3002\u5B87\u5B99\u4EBA\u3092\u300C\u90E8\u5C4B3\u300D\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3088\u3046\uFF01";
    }
  }
  function prepareTutorialNextTurn(state) {
    const tut = state.tutorial;
    if (state.mode !== "tutorial" || !tut) return false;
    if (tut.stepIndex === 1 && state.turn === 1) {
      state.turn = 2;
      state.phase = "thinking";
      state.blockedRoads.clear();
      const aliens = state.characters.filter((c) => c.kind === "alien");
      const humans = state.characters.filter((c) => c.kind === "human");
      if (aliens[0]) {
        aliens[0].alienOrder = 1;
        aliens[0].route = [2, 3];
        aliens[0].initialRoute = [2, 3];
        aliens[0].targetRoom = 3;
        aliens[0].initialTargetRoom = 3;
        aliens[0].redirectedThisTurn = false;
      }
      if (aliens[1]) {
        aliens[1].alienOrder = 2;
        aliens[1].route = [2, 1];
        aliens[1].initialRoute = [2, 1];
        aliens[1].targetRoom = 1;
        aliens[1].initialTargetRoom = 1;
        aliens[1].redirectedThisTurn = false;
      }
      if (humans[0]) {
        humans[0].newlyBorn = false;
        humans[0].route = [3, 2];
        humans[0].initialRoute = [3, 2];
        humans[0].targetRoom = 2;
        humans[0].initialTargetRoom = 2;
        humans[0].redirectedThisTurn = false;
      }
      tut.instruction = "\u96A3\u306E\u4EBA\u9593\u304C\u8B66\u6212\u30E2\u30FC\u30C9\uFF08\uFF01\uFF09\u306B\uFF01\u79FB\u52D5\u3067\u6700\u521D\u306B\u901A\u3063\u305F\u9053\u306B\u5730\u96F7\u3092\u8A2D\u7F6E\u3057\u3001\u8E0F\u3093\u3060\u5B87\u5B99\u4EBA\u306F\u6D88\u6EC5\u3057\u307E\u3059\u3002\u300C\u79FB\u52D5\u958B\u59CB\u300D\u3092\u62BC\u305D\u3046\uFF01";
      tut.canStartMove = true;
      return true;
    }
    return false;
  }
  function markTutorialStepCompleted(state) {
    const tut = state.tutorial;
    if (state.mode !== "tutorial" || !tut) return;
    tut.stepCompleted = true;
    tut.canStartMove = false;
    tut.highlightRoad = void 0;
    tut.highlightRoom = void 0;
    tut.allCompleted = tut.stepIndex >= tut.totalSteps - 1;
    for (const ch of state.characters) {
      ch.targetRoom = null;
      ch.route = [ch.room];
    }
    const takeaways = [
      "\u30AF\u30EA\u30A2\uFF01\u540C\u3058\u90E8\u5C4B\u3067\u5B87\u5B99\u4EBA \u2267 \u4EBA\u9593\u306B\u306A\u308B\u3068\u3001\u4EBA\u9593\u306F\u5B87\u5B99\u4EBA\u306B\u5909\u308F\u308A\u307E\u3059\u3002",
      "\u30AF\u30EA\u30A2\uFF01\u8B66\u6212\u30E2\u30FC\u30C9\u306E\u4EBA\u9593\u304C\u5730\u96F7\u3092\u8A2D\u7F6E\u3057\u3001\u8E0F\u3093\u3060\u5B87\u5B99\u4EBA\u304C\u6D88\u6EC5\u3057\u307E\u3057\u305F\uFF01",
      "\u30AF\u30EA\u30A2\uFF01\u5B87\u5B99\u4EBA\u304C\u3044\u306A\u3044\u90E8\u5C4B\u306B\u4EBA\u9593\u304C2\u4EBA\u305D\u308D\u3046\u3068\u3001\u65B0\u3057\u3044\u4EBA\u9593\u304C\u8A95\u751F\u3057\u307E\u3059\u3002",
      "\u30AF\u30EA\u30A2\uFF01\u5C01\u9396\u3057\u305F\u9053\u306F\u4EBA\u9593\u3060\u3051\u304C\u901A\u308C\u305A\u3001\u5B87\u5B99\u4EBA\u306F\u305D\u306E\u307E\u307E\u901A\u904E\u3067\u304D\u307E\u3057\u305F\uFF01",
      "\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u5B8C\u4E86\uFF01\u3053\u308C\u3067\u6E96\u5099\u4E07\u7AEF\u3002\u597D\u304D\u306A\u6226\u7565\u30E2\u30FC\u30C9\u3067\u904A\u3093\u3067\u307F\u3088\u3046\uFF01"
    ];
    tut.instruction = takeaways[tut.stepIndex] ?? takeaways[takeaways.length - 1];
  }

  // src/scene.ts
  var FONT_STACK = `'VarelaRound', 'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', 'Yu Gothic', 'Meiryo', sans-serif`;
  var DISPLAY_FONT_STACK = `'LilitaOne', 'VarelaRound', 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif`;
  function hashVariantIndex(id) {
    const num = Number(id.replace(/\D/g, ""));
    if (!Number.isNaN(num) && num > 0) {
      return (num - 1) % 4;
    }
    let h = 0;
    for (let i = 0; i < id.length; i++) {
      h = h * 31 + id.charCodeAt(i) | 0;
    }
    return Math.abs(h) % 4;
  }
  var BoardScene = class extends import_phaser.default.Scene {
    puzzleState;
    audio;
    hooks;
    bgImage;
    starDots = [];
    boardGraphics;
    trapGraphics;
    routeGraphics;
    tutorialGraphics;
    effectGraphics;
    roomBounds = /* @__PURE__ */ new Map();
    roadBounds = /* @__PURE__ */ new Map();
    roomLabels = /* @__PURE__ */ new Map();
    roomStatusTags = /* @__PURE__ */ new Map();
    roadZones = /* @__PURE__ */ new Map();
    roadHoverTooltip;
    roadHoverTooltipBg;
    roadHoverTooltipText;
    alertHoverTooltip;
    alertHoverTooltipBg;
    alertHoverTooltipText;
    charVisuals = /* @__PURE__ */ new Map();
    hoveredRoad = null;
    hoveredCharId = null;
    selectedAlienId = null;
    draggingAlienId = null;
    dragGhost = null;
    dragHoverRoom = null;
    dragPath = [];
    lastDragX = 0;
    lastDragPointerX = 0;
    lastDragPointerY = 0;
    roomSize = 140;
    roadGap = 48;
    resultTimers = [];
    activeTweens = [];
    celebrationTimer = null;
    celebrationObjects = [];
    resultVfxObjects = [];
    victoryFireworks = null;
    visualTrapsOverride = null;
    deferredConversionVisuals = /* @__PURE__ */ new Map();
    deferredBirthCharIds = /* @__PURE__ */ new Set();
    isDestroyed = false;
    constructor() {
      super({ key: "BoardScene" });
    }
    init(data) {
      this.audio = data.audio;
      this.hooks = data.hooks;
      this.isDestroyed = false;
      this.hoveredRoad = null;
      this.hoveredCharId = null;
      this.selectedAlienId = null;
      this.draggingAlienId = null;
      this.dragHoverRoom = null;
      this.dragPath = [];
      this.dragGhost = null;
      this.lastDragX = 0;
      this.lastDragPointerX = 0;
      this.lastDragPointerY = 0;
      this.visualTrapsOverride = null;
      this.deferredConversionVisuals.clear();
      this.deferredBirthCharIds.clear();
      this.resultVfxObjects = [];
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_bg.png");
      this.load.spritesheet("humans_pastel", "assets/sprites/humans_pastel.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("humans_alert", "assets/sprites/humans_alert.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("aliens", "assets/sprites/aliens.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      const fwCanvas = document.getElementById("victory-fireworks-canvas");
      this.victoryFireworks = new VictoryFireworks(fwCanvas);
      this.bgImage = this.add.image(w / 2, h / 2, "space_bg").setDepth(0);
      this.fitBackground(w, h);
      this.createAmbientStars(w, h);
      this.boardGraphics = this.add.graphics().setDepth(2);
      this.trapGraphics = this.add.graphics().setDepth(3);
      this.routeGraphics = this.add.graphics().setDepth(4);
      this.tutorialGraphics = this.add.graphics().setDepth(11);
      this.effectGraphics = this.add.graphics().setDepth(12);
      this.createBoardInteractiveElements();
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.input.on(
        "pointerdown",
        (_pointer, currentlyOver) => {
          if (currentlyOver.length === 0 && (this.hoveredCharId !== null || this.hoveredRoad !== null)) {
            this.clearHoverTooltips();
          }
        }
      );
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.isDestroyed = true;
        this.scale.off("resize", this.handleResize, this);
        this.input.off("pointermove", this.handlePointerMove, this);
        this.input.off("pointerup", this.handlePointerUp, this);
        this.clearAllAnimations();
        this.victoryFireworks?.stop();
      });
      const initialMode = this.pendingStartMode ?? this.currentMode;
      this.currentMode = initialMode;
      if (this.pendingStartMode === "tutorial") {
        this.puzzleState = createTutorialStepState(0);
      } else {
        const normalMode = initialMode === "survival" ? "survival" : "invasion";
        this.puzzleState = createInitialPuzzleState(
          this.pendingStartMode ? "playing" : "title",
          normalMode
        );
      }
      const startedMode = this.pendingStartMode;
      this.pendingStartMode = null;
      this.hooks.onStateChanged(this.puzzleState);
      this.relayout(w, h);
      this.rebuildCharacterVisuals();
      this.redrawBoard();
      if (startedMode === "invasion" || startedMode === "survival") {
        this.hooks.onModeBanner(startedMode);
      }
    }
    currentMode = "invasion";
    lastNormalMode = "invasion";
    pendingStartMode = null;
    getActiveRooms() {
      return this.puzzleState?.activeRooms ?? ALL_ROOMS;
    }
    getActiveRoads() {
      if (!this.puzzleState?.activeRooms) return ALL_ROADS;
      const roomSet = new Set(this.puzzleState.activeRooms);
      return ALL_ROADS.filter(([a, b]) => roomSet.has(a) && roomSet.has(b));
    }
    startFromTitle(mode = "invasion") {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("click");
      this.currentMode = mode;
      if (mode === "invasion" || mode === "survival") {
        this.lastNormalMode = mode;
      }
      if (!this.puzzleState) {
        this.pendingStartMode = mode;
        return;
      }
      if (mode !== "tutorial" && this.puzzleState.mode === mode && this.puzzleState.screen === "title") {
        this.puzzleState.screen = "playing";
        this.hooks.onStateChanged(this.puzzleState);
        this.relayout(this.scale.width, this.scale.height);
        this.layoutCharactersInstant();
        this.redrawBoard();
        this.hooks.onModeBanner(mode);
        return;
      }
      this.clearAllAnimations();
      this.hoveredRoad = null;
      this.hoveredCharId = null;
      this.selectedAlienId = null;
      this.cancelDrag();
      if (mode === "tutorial") {
        this.puzzleState = createTutorialStepState(0);
      } else {
        this.puzzleState = createInitialPuzzleState("playing", mode);
      }
      this.hooks.onStateChanged(this.puzzleState);
      this.relayout(this.scale.width, this.scale.height);
      this.rebuildCharacterVisuals();
      this.redrawBoard();
      if (mode === "invasion" || mode === "survival") {
        this.hooks.onModeBanner(mode);
      }
    }
    returnToTitle() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.clearAllAnimations();
      this.hoveredRoad = null;
      this.hoveredCharId = null;
      this.selectedAlienId = null;
      this.cancelDrag();
      this.currentMode = this.lastNormalMode;
      this.puzzleState = createInitialPuzzleState("title", this.lastNormalMode);
      this.hooks.onStateChanged(this.puzzleState);
      this.relayout(this.scale.width, this.scale.height);
      this.rebuildCharacterVisuals();
      this.redrawBoard();
    }
    restartGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.clearAllAnimations();
      this.hoveredRoad = null;
      this.hoveredCharId = null;
      this.selectedAlienId = null;
      this.cancelDrag();
      if (this.currentMode === "tutorial") {
        const stepIdx = this.puzzleState.tutorial?.stepIndex ?? 0;
        this.puzzleState = createTutorialStepState(stepIdx);
      } else {
        this.puzzleState = createInitialPuzzleState("playing", this.currentMode);
      }
      this.hooks.onStateChanged(this.puzzleState);
      this.relayout(this.scale.width, this.scale.height);
      this.rebuildCharacterVisuals();
      this.redrawBoard();
      if (this.currentMode === "invasion" || this.currentMode === "survival") {
        this.hooks.onModeBanner(this.currentMode);
      }
    }
    advanceTutorialStep() {
      if (this.puzzleState.mode !== "tutorial" || !this.puzzleState.tutorial) return;
      const nextIdx = this.puzzleState.tutorial.stepIndex + 1;
      if (nextIdx >= TUTORIAL_STEP_COUNT) return;
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.clearAllAnimations();
      this.hoveredRoad = null;
      this.hoveredCharId = null;
      this.selectedAlienId = null;
      this.cancelDrag();
      this.puzzleState = createTutorialStepState(nextIdx);
      this.hooks.onStateChanged(this.puzzleState);
      this.relayout(this.scale.width, this.scale.height);
      this.rebuildCharacterVisuals();
      this.redrawBoard();
    }
    triggerMovementPhase() {
      if (this.hooks.isRulesOpen()) return;
      if (this.puzzleState.screen !== "playing" || this.puzzleState.phase !== "thinking") return;
      if (this.puzzleState.mode === "tutorial" && this.puzzleState.tutorial) {
        if (!this.puzzleState.tutorial.canStartMove || this.puzzleState.tutorial.stepCompleted) {
          return;
        }
      }
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.cancelDrag();
      this.hoveredRoad = null;
      this.hoveredCharId = null;
      this.selectedAlienId = null;
      this.visualTrapsOverride = new Set(this.puzzleState.traps);
      const plan = resolveMovementPhase(this.puzzleState);
      this.hooks.onStateChanged(this.puzzleState);
      this.redrawBoard();
      this.playMovementAnimation(plan, () => {
        if (this.isDestroyed) return;
        this.visualTrapsOverride = null;
        this.redrawBoard();
        const preResultAlerted = /* @__PURE__ */ new Map();
        for (const ch of this.puzzleState.characters) {
          if (ch.kind === "human") {
            preResultAlerted.set(ch.id, ch.alerted);
          }
        }
        const result = evaluateResultPhase(this.puzzleState);
        this.deferredBirthCharIds.clear();
        for (const cid of result.bornCharIds) {
          this.deferredBirthCharIds.add(cid);
        }
        this.hooks.onStateChanged(this.getVisibleStateForUI());
        this.playResultAnimation(result, preResultAlerted);
      });
    }
    clearAllAnimations() {
      for (const tw of this.activeTweens) {
        if (tw && tw.isPlaying()) tw.stop();
      }
      this.activeTweens = [];
      for (const tm of this.resultTimers) {
        tm.remove(false);
      }
      this.resultTimers = [];
      this.visualTrapsOverride = null;
      this.deferredConversionVisuals.clear();
      this.deferredBirthCharIds.clear();
      for (const obj of this.resultVfxObjects) {
        if (obj && obj.active) obj.destroy();
      }
      this.resultVfxObjects = [];
      this.victoryFireworks?.stop();
      if (this.celebrationTimer) {
        this.celebrationTimer.remove(false);
        this.celebrationTimer = null;
      }
      for (const obj of this.celebrationObjects) {
        obj.destroy();
      }
      this.celebrationObjects = [];
      for (const tag of this.roomStatusTags.values()) {
        tag.destroy();
      }
      this.roomStatusTags.clear();
      if (this.effectGraphics) {
        this.effectGraphics.clear();
      }
      if (this.trapGraphics) {
        this.trapGraphics.clear();
      }
      if (this.tutorialGraphics) {
        this.tutorialGraphics.clear();
      }
    }
    fitBackground(w, h) {
      if (!this.bgImage) return;
      const tex = this.bgImage.texture.getSourceImage();
      const tw = tex.width || 2048;
      const th = tex.height || 1024;
      const scale = Math.max(w / tw, h / th);
      this.bgImage.setPosition(w / 2, h / 2).setScale(scale);
    }
    createAmbientStars(w, h) {
      this.starDots.forEach((s) => s.obj.destroy());
      this.starDots = [];
      const palette = [7340009, 13073919, 16777215, 16757721, 16770688];
      for (let i = 0; i < 44; i++) {
        const color = palette[i % palette.length];
        const x = Math.random() * w;
        const y = Math.random() * h;
        const isSparkle = i % 4 === 0;
        const shape = isSparkle ? this.add.star(x, y, 4, 1.5, 4.2 + i % 3 * 1.1, color, 0.48).setDepth(1) : this.add.circle(x, y, 1 + i % 3 * 0.6, color, 0.35).setDepth(1);
        this.starDots.push({
          obj: shape,
          speed: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: isSparkle ? 0.25 : 0.18,
          twinkleScale: isSparkle
        });
      }
    }
    createBoardInteractiveElements() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const id of ALL_ROOMS) {
        const lbl = this.add.text(0, 0, String(id), {
          fontFamily: DISPLAY_FONT_STACK,
          fontSize: "15px",
          color: "#a8fbff"
        }).setOrigin(0.5, 0.5).setResolution(dpr).setDepth(5);
        this.roomLabels.set(id, lbl);
      }
      for (const [a, b] of ALL_ROADS) {
        const key = roadKey(a, b);
        const zone = this.add.zone(0, 0, 48, 48).setInteractive({ useHandCursor: true }).setDepth(6);
        zone.on("pointerover", () => {
          if (this.hooks.isRulesOpen()) return;
          this.hoveredRoad = key;
          this.redrawBoard();
        });
        zone.on("pointerout", () => {
          if (this.hoveredRoad === key) {
            this.hoveredRoad = null;
            this.redrawBoard();
          }
        });
        zone.on("pointerdown", () => {
          if (this.hooks.isRulesOpen()) return;
          if (this.draggingAlienId) return;
          if (this.puzzleState.screen !== "playing" || this.puzzleState.phase !== "thinking") return;
          if (this.puzzleState.mode === "tutorial" && this.puzzleState.tutorial) {
            const tut = this.puzzleState.tutorial;
            if (!tut.allowRoadBlock || tut.stepCompleted) {
              this.audio.play("bonk");
              return;
            }
            if (tut.highlightRoad && key !== tut.highlightRoad && !this.puzzleState.blockedRoads.has(key)) {
              this.audio.play("bonk");
              this.hooks.onToast("\u5149\u3063\u3066\u3044\u308B\u9053\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3088\u3046\uFF01");
              return;
            }
          }
          this.audio.unlockAndStartBgm();
          const res = toggleRoadBlock(this.puzzleState, key);
          if (res.ok) {
            if (res.blocked) {
              this.audio.play("block");
              this.pulseRoadEffect(key, 16731501);
            } else {
              this.audio.play("click");
              this.pulseRoadEffect(key, 6091496);
            }
            refreshTutorialMeta(this.puzzleState);
            this.refreshCharacterIndicators();
            this.redrawBoard();
            this.hooks.onStateChanged(this.puzzleState);
          } else if (res.reason) {
            this.audio.play("bonk");
            this.hooks.onToast(res.reason);
          }
        });
        this.roadZones.set(key, zone);
      }
      this.roadHoverTooltipBg = this.add.graphics();
      this.roadHoverTooltipText = this.add.text(0, 0, "", {
        fontFamily: FONT_STACK,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5).setResolution(dpr);
      this.roadHoverTooltip = this.add.container(0, 0, [this.roadHoverTooltipBg, this.roadHoverTooltipText]).setDepth(15).setVisible(false);
      this.alertHoverTooltipBg = this.add.graphics();
      this.alertHoverTooltipText = this.add.text(0, 0, "", {
        fontFamily: FONT_STACK,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffe6f0",
        align: "center"
      }).setOrigin(0.5, 0.5).setResolution(dpr);
      this.alertHoverTooltip = this.add.container(0, 0, [this.alertHoverTooltipBg, this.alertHoverTooltipText]).setDepth(17).setVisible(false);
    }
    handleResize(gameSize) {
      const w = gameSize.width;
      const h = gameSize.height;
      this.fitBackground(w, h);
      this.victoryFireworks?.resize();
      for (const s of this.starDots) {
        s.obj.setPosition(Math.random() * w, Math.random() * h);
      }
      this.relayout(w, h);
      this.layoutCharactersInstant();
      this.redrawBoard();
    }
    getSafeInsets(w, h, cols, rows) {
      const isTutorial = this.puzzleState?.mode === "tutorial";
      if (w >= 960 && h >= 600) {
        return {
          topSafe: isTutorial ? 168 : 76,
          bottomSafe: 78,
          sideSafe: 24
        };
      }
      const sideSafe = w < 500 ? 10 : 16;
      const uiLayer = document.getElementById("ui-layer");
      const uiVisible = Boolean(uiLayer && window.getComputedStyle(uiLayer).display !== "none");
      const isPortraitPhone = w <= 680 && h > 500;
      let topSafe = isTutorial ? isPortraitPhone ? 156 : 120 : isPortraitPhone ? 86 : 52;
      if (uiVisible) {
        const topStack = document.getElementById("top-stack");
        const rect = topStack?.getBoundingClientRect();
        if (rect && rect.height > 0) {
          topSafe = Math.max(topSafe * 0.6, Math.ceil(rect.bottom) + 10);
        }
      }
      let bottomSafe = 68;
      const actionsEl = document.getElementById("bottom-actions");
      const bottomHud = document.getElementById("bottom-hud");
      const actionsRect = uiVisible ? actionsEl?.getBoundingClientRect() : void 0;
      const bottomRect = uiVisible ? bottomHud?.getBoundingClientRect() : void 0;
      if (h < 540 && w >= 620) {
        const minimalBottom = 14;
        const availW = Math.max(240, w - sideSafe * 2);
        const availH = Math.max(160, h - topSafe - minimalBottom);
        const estBoardW = cols === 3 && rows === 3 ? Math.min(availW, availH, 580) : (() => {
          const gapRatio = 0.34;
          const unitW = cols + (cols - 1) * gapRatio;
          const unitH = rows + (rows - 1) * gapRatio;
          const room = Math.max(68, Math.min(availW / unitW, availH / unitH, 168));
          return room * unitW;
        })();
        const boardRight = (w + estBoardW) / 2;
        const ctaLeft = actionsRect && actionsRect.width > 0 ? actionsRect.left : w - 140;
        if (boardRight <= ctaLeft - 14) {
          bottomSafe = minimalBottom;
        } else {
          bottomSafe = actionsRect && actionsRect.height > 0 ? Math.max(54, h - Math.floor(actionsRect.top) + 10) : 60;
        }
      } else if (uiVisible) {
        const refTop = bottomRect && bottomRect.height > 0 ? bottomRect.top : actionsRect && actionsRect.height > 0 ? actionsRect.top : h - 60;
        bottomSafe = Math.max(62, h - Math.floor(refTop) + 10);
      }
      return { topSafe, bottomSafe, sideSafe };
    }
    relayout(w, h) {
      const activeRooms = this.getActiveRooms();
      const activeRoomSet = new Set(activeRooms);
      let minCol = 2;
      let maxCol = 0;
      let minRow = 2;
      let maxRow = 0;
      for (const id of activeRooms) {
        const { row, col } = roomToGrid(id);
        if (col < minCol) minCol = col;
        if (col > maxCol) maxCol = col;
        if (row < minRow) minRow = row;
        if (row > maxRow) maxRow = row;
      }
      const cols = Math.max(1, maxCol - minCol + 1);
      const rows = Math.max(1, maxRow - minRow + 1);
      const { topSafe, bottomSafe, sideSafe } = this.getSafeInsets(w, h, cols, rows);
      const availW = Math.max(240, w - sideSafe * 2);
      const availH = Math.max(150, h - topSafe - bottomSafe);
      const gapRatio = 0.34;
      const unitW = cols + (cols - 1) * gapRatio;
      const unitH = rows + (rows - 1) * gapRatio;
      if (activeRooms.length === ALL_ROOMS.length) {
        const boardSize = Math.min(availW, availH, 580);
        this.roomSize = boardSize * 0.272;
        this.roadGap = (boardSize - this.roomSize * 3) / 2;
      } else {
        const maxRoom = Math.min(availW / unitW, availH / unitH, 168);
        this.roomSize = Math.max(68, maxRoom);
        this.roadGap = this.roomSize * gapRatio;
      }
      const totalW = cols * this.roomSize + (cols - 1) * this.roadGap;
      const totalH = rows * this.roomSize + (rows - 1) * this.roadGap;
      const boardLeft = (w - totalW) / 2;
      const boardTop = topSafe + (availH - totalH) / 2;
      this.roomBounds.clear();
      const chipPad = Math.max(4, Math.round(this.roomSize * 0.045));
      for (const id of ALL_ROOMS) {
        const lbl = this.roomLabels.get(id);
        if (!activeRoomSet.has(id)) {
          if (lbl) lbl.setVisible(false);
          continue;
        }
        const { row, col } = roomToGrid(id);
        const left = boardLeft + (col - minCol) * (this.roomSize + this.roadGap);
        const top = boardTop + (row - minRow) * (this.roomSize + this.roadGap);
        const cx = left + this.roomSize / 2;
        const cy = top + this.roomSize / 2;
        this.roomBounds.set(id, { id, cx, cy, left, top, size: this.roomSize });
        if (lbl) {
          const chipSize = Math.max(20, this.roomSize * 0.175);
          const fontPx = Math.max(12, Math.round(this.roomSize * 0.125));
          lbl.setVisible(true);
          lbl.setFontSize(fontPx);
          lbl.setPosition(left + chipPad + chipSize / 2, top + chipPad + chipSize / 2);
        }
      }
      this.roadBounds.clear();
      const minHit = 44;
      for (const [a, b] of ALL_ROADS) {
        const key = roadKey(a, b);
        const zone = this.roadZones.get(key);
        if (!activeRoomSet.has(a) || !activeRoomSet.has(b)) {
          if (zone) zone.setVisible(false).disableInteractive();
          continue;
        }
        const ra = this.roomBounds.get(a);
        const rb = this.roomBounds.get(b);
        const horizontal = Math.abs(ra.cy - rb.cy) < 1;
        const x1 = horizontal ? ra.cx + this.roomSize / 2 : ra.cx;
        const y1 = horizontal ? ra.cy : ra.cy + this.roomSize / 2;
        const x2 = horizontal ? rb.cx - this.roomSize / 2 : rb.cx;
        const y2 = horizontal ? rb.cy : rb.cy - this.roomSize / 2;
        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2;
        const hitW = horizontal ? Math.max(minHit, this.roadGap + 12) : Math.max(minHit, this.roomSize * 0.58);
        const hitH = horizontal ? Math.max(minHit, this.roomSize * 0.58) : Math.max(minHit, this.roadGap + 12);
        this.roadBounds.set(key, {
          key,
          a,
          b,
          x1,
          y1,
          x2,
          y2,
          cx,
          cy,
          horizontal,
          hitW,
          hitH
        });
        if (zone) {
          zone.setVisible(true).setInteractive({ useHandCursor: true });
          zone.setPosition(cx, cy).setSize(hitW, hitH);
        }
      }
    }
    rebuildCharacterVisuals() {
      for (const vis of this.charVisuals.values()) {
        vis.container.destroy();
      }
      this.charVisuals.clear();
      for (const ch of this.puzzleState.characters) {
        this.createCharVisual(ch);
      }
      this.layoutCharactersInstant();
    }
    getVisibleTraps() {
      return this.visualTrapsOverride ?? this.puzzleState.traps;
    }
    getCharTextureAndFrame(ch, variantIndex) {
      const deferred = this.deferredConversionVisuals.get(ch.id);
      if (deferred) {
        return {
          key: deferred.wasAlerted ? "humans_alert" : "humans_pastel",
          frame: variantIndex % 4
        };
      }
      if (ch.kind === "alien") {
        return { key: "aliens", frame: variantIndex % 4 };
      }
      if (ch.alerted) {
        return { key: "humans_alert", frame: variantIndex % 4 };
      }
      return { key: "humans_pastel", frame: variantIndex % 4 };
    }
    createCharVisual(ch) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const variantIndex = hashVariantIndex(ch.id);
      const { key: texKey, frame } = this.getCharTextureAndFrame(ch, variantIndex);
      const container = this.add.container(0, 0).setDepth(8);
      const shadow = this.add.ellipse(0, 18, 36, 12, 394264, 0.45);
      const sprite = this.add.image(0, 0, texKey, frame).setOrigin(0.5, 0.5);
      const alertBg = this.add.circle(0, 0, 10.5, 16726911, 1).setStrokeStyle(2, 16777215, 0.96);
      const alertTxt = this.add.text(0, 0, "!", {
        fontFamily: DISPLAY_FONT_STACK,
        fontSize: "14px",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5).setResolution(dpr);
      const alertBadge = this.add.container(0, 0, [alertBg, alertTxt]).setVisible(false);
      const bubbleBg = this.add.graphics();
      const bubbleText = this.add.text(0, 0, "", {
        fontFamily: DISPLAY_FONT_STACK,
        fontSize: "14px",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5).setResolution(dpr);
      const bubble = this.add.container(0, 0, [bubbleBg, bubbleText]).setVisible(false);
      bubble.setData("bg", bubbleBg);
      const orderBg = this.add.graphics();
      orderBg.fillStyle(1248820, 0.96);
      orderBg.fillRoundedRect(-26, -12, 52, 23, 10);
      orderBg.lineStyle(2, 16769095, 1);
      orderBg.strokeRoundedRect(-26, -12, 52, 23, 10);
      const orderText = this.add.text(0, -0.5, "", {
        fontFamily: FONT_STACK,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffe047"
      }).setOrigin(0.5, 0.5).setResolution(dpr);
      const orderBadge = this.add.container(0, 0, [orderBg, orderText]).setVisible(false);
      const statusBg = this.add.graphics();
      const statusText = this.add.text(0, 0, "", {
        fontFamily: FONT_STACK,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5).setResolution(dpr);
      const statusTag = this.add.container(0, 0, [statusBg, statusText]).setVisible(false);
      statusTag.setData("bg", statusBg);
      container.add([shadow, sprite, bubble, alertBadge, orderBadge, statusTag]);
      sprite.setInteractive({
        useHandCursor: true,
        hitArea: new import_phaser.default.Geom.Rectangle(-16, -16, 288, 288),
        hitAreaCallback: import_phaser.default.Geom.Rectangle.Contains
      });
      sprite.on("pointerover", () => {
        if (this.hooks.isRulesOpen()) return;
        this.hoveredCharId = ch.id;
        this.refreshCharacterIndicators();
        this.redrawRoutes();
        this.updateAlertHoverTooltip();
      });
      sprite.on("pointerout", () => {
        if (this.hoveredCharId === ch.id) {
          this.hoveredCharId = null;
          this.refreshCharacterIndicators();
          this.redrawRoutes();
          this.updateAlertHoverTooltip();
        }
      });
      sprite.on("pointerdown", (pointer) => {
        if (this.hooks.isRulesOpen()) return;
        if (this.puzzleState.screen !== "playing" || this.puzzleState.phase !== "thinking") return;
        this.audio.unlockAndStartBgm();
        const liveChar = this.puzzleState.characters.find((c) => c.id === ch.id);
        if (!liveChar) return;
        const controllableKind = getControllableKind(this.puzzleState.mode);
        const allowDragInMode = this.puzzleState.mode === "tutorial" ? Boolean(this.puzzleState.tutorial?.allowAlienDrag && !this.puzzleState.tutorial?.stepCompleted) : controllableKind !== null;
        if (allowDragInMode && controllableKind !== null && liveChar.kind === controllableKind) {
          this.selectedAlienId = liveChar.id;
          this.hoveredCharId = liveChar.id;
          this.refreshCharacterIndicators();
          this.redrawRoutes();
          const alreadyRedirected = liveChar.redirectedThisTurn;
          if (this.puzzleState.operationsUsed >= this.puzzleState.maxOperations && !alreadyRedirected) {
            this.audio.play("bonk");
            this.hooks.onToast(`\u64CD\u4F5C\u56DE\u6570\u304C\u4E0A\u9650\uFF08${this.puzzleState.maxOperations}\u56DE\uFF09\u3067\u3059`);
            return;
          }
          this.startAlienDrag(liveChar, pointer);
        } else {
          this.hoveredCharId = liveChar.id;
          this.refreshCharacterIndicators();
          this.redrawRoutes();
          this.updateAlertHoverTooltip();
        }
      });
      const vis = {
        id: ch.id,
        variantIndex,
        container,
        shadow,
        sprite,
        alertBadge,
        bubble,
        bubbleText,
        orderBadge,
        orderText,
        statusTag,
        statusText,
        baseScale: 0.25,
        slotX: 0,
        slotY: 0,
        bobPhase: Math.random() * Math.PI * 2,
        isAnimating: false
      };
      this.charVisuals.set(ch.id, vis);
      return vis;
    }
    computeRoomSlot(roomId, indexInRoom, totalInRoom) {
      const rb = this.roomBounds.get(roomId);
      const baseY = rb.cy + this.roomSize * 0.08;
      const s = this.roomSize;
      let targetPx = s * 0.49;
      let dx = 0;
      let dy = 0;
      if (totalInRoom === 1) {
        targetPx = s * 0.49;
        dx = 0;
        dy = 0;
      } else if (totalInRoom === 2) {
        targetPx = s * 0.38;
        dx = (indexInRoom === 0 ? -1 : 1) * s * 0.21;
        dy = 0;
      } else if (totalInRoom === 3) {
        targetPx = s * 0.32;
        if (indexInRoom === 0) {
          dx = -s * 0.21;
          dy = -s * 0.11;
        } else if (indexInRoom === 1) {
          dx = s * 0.21;
          dy = -s * 0.11;
        } else {
          dx = 0;
          dy = s * 0.18;
        }
      } else if (totalInRoom === 4) {
        targetPx = s * 0.28;
        const col = indexInRoom % 2;
        const row = Math.floor(indexInRoom / 2);
        dx = (col === 0 ? -1 : 1) * s * 0.2;
        dy = (row === 0 ? -1 : 1) * s * 0.16;
      } else {
        targetPx = s * 0.23;
        const cols = 3;
        const col = indexInRoom % cols;
        const row = Math.floor(indexInRoom / cols);
        dx = (col - 1) * s * 0.26;
        dy = (row - 0.5) * s * 0.25;
      }
      return {
        x: rb.cx + dx,
        y: baseY + dy,
        scale: targetPx / 256
      };
    }
    layoutCharactersInstant() {
      for (const room of ALL_ROOMS) {
        const chars = this.puzzleState.characters.filter(
          (c) => c.room === room && !this.deferredBirthCharIds.has(c.id)
        );
        chars.forEach((ch, idx) => {
          const vis = this.charVisuals.get(ch.id);
          if (!vis) return;
          const slot = this.computeRoomSlot(room, idx, chars.length);
          vis.slotX = slot.x;
          vis.slotY = slot.y;
          vis.baseScale = slot.scale;
          vis.isAnimating = false;
          vis.container.setPosition(slot.x, slot.y);
          vis.sprite.setScale(slot.scale).setPosition(0, 0).setAngle(0);
          vis.shadow.setPosition(0, slot.scale * 108).setScale(slot.scale * 3.1, slot.scale * 2.7);
          this.updateVisualAttachments(vis, ch, chars.length);
        });
      }
      this.refreshCharacterIndicators();
    }
    updateVisualAttachments(vis, ch, totalInRoom = 1) {
      const { key: texKey, frame } = this.getCharTextureAndFrame(ch, vis.variantIndex);
      if (vis.sprite.texture.key !== texKey || Number(vis.sprite.frame.name) !== frame) {
        vis.sprite.setTexture(texKey, frame);
      }
      const r = Math.max(16, vis.baseScale * 116);
      const uiScale = import_phaser.default.Math.Clamp(this.roomSize / 120, 0.72, 1.02);
      const crowdScale = totalInRoom >= 3 ? 0.78 : totalInRoom === 2 ? 0.88 : 1;
      vis.alertBadge.setScale(uiScale * crowdScale).setPosition(-r * 0.9, -r * 0.86);
      vis.bubble.setScale(uiScale * crowdScale).setPosition(r * 0.88, -r * 0.92);
      const hasAlienBubble = ch.kind === "alien" && ch.targetRoom !== null;
      vis.orderBadge.setScale(uiScale * crowdScale).setPosition(hasAlienBubble ? -r * 0.82 : 0, hasAlienBubble ? -r * 1.24 : -r * 1.24);
      vis.statusTag.setScale(uiScale).setPosition(0, r * 0.92);
      if (ch.kind === "alien") {
        vis.orderText.setText(`\u9806:${ch.alienOrder}`);
      }
    }
    renderDestinationBubble(vis, ch, destRoom, isBreeding) {
      const bg = vis.bubble.getData("bg");
      bg.clear();
      if (ch.kind === "alien") {
        const borderCol2 = 6094638;
        const arrowCol2 = 13172557;
        bg.fillStyle(borderCol2, 0.22);
        bg.fillRoundedRect(-26, -15, 52, 30, 11);
        bg.fillStyle(861724, 0.97);
        bg.fillRoundedRect(-23, -12, 46, 24, 9);
        bg.lineStyle(2, borderCol2, 1);
        bg.strokeRoundedRect(-23, -12, 46, 24, 9);
        bg.fillStyle(861724, 0.97);
        bg.fillTriangle(-11, 11, -17, 17, -4, 11);
        bg.lineStyle(1.8, borderCol2, 1);
        bg.lineBetween(-11, 11, -17, 17);
        bg.lineBetween(-17, 17, -4, 11);
        bg.lineStyle(2.4, arrowCol2, 1);
        bg.lineBetween(-16, 0, -6.5, 0);
        bg.fillStyle(arrowCol2, 1);
        bg.fillTriangle(-3, 0, -8.5, -4.5, -8.5, 4.5);
        bg.fillStyle(1457451, 0.98);
        bg.fillRoundedRect(0, -9, 19, 18, 5);
        bg.lineStyle(1.4, borderCol2, 0.9);
        bg.strokeRoundedRect(0, -9, 19, 18, 5);
        vis.bubbleText.setPosition(9.5, 0);
        vis.bubbleText.setFontSize(13);
        vis.bubbleText.setText(String(destRoom));
        vis.bubbleText.setColor("#d8ffba");
        return;
      }
      if (isBreeding) {
        bg.fillStyle(16733644, 0.26);
        bg.fillRoundedRect(-28, -17, 56, 34, 13);
        bg.fillStyle(16765286, 0.24);
        bg.fillRoundedRect(-25, -14, 50, 28, 10);
        bg.fillStyle(2362422, 0.98);
        bg.fillRoundedRect(-23, -12, 46, 24, 9);
        bg.lineStyle(2.2, 16765286, 1);
        bg.strokeRoundedRect(-23, -12, 46, 24, 9);
        bg.fillStyle(2362422, 0.98);
        bg.fillTriangle(-11, 11, -17, 17, -4, 11);
        bg.lineStyle(1.8, 16765286, 1);
        bg.lineBetween(-11, 11, -17, 17);
        bg.lineBetween(-17, 17, -4, 11);
        bg.lineStyle(2.4, 16738013, 1);
        bg.lineBetween(-16, 0, -6.5, 0);
        bg.fillStyle(16738013, 1);
        bg.fillTriangle(-3, 0, -8.5, -4.5, -8.5, 4.5);
        bg.fillStyle(5903437, 0.99);
        bg.fillRoundedRect(0, -9, 19, 18, 5);
        bg.lineStyle(1.6, 16769095, 1);
        bg.strokeRoundedRect(0, -9, 19, 18, 5);
        this.drawStar(bg, 21, -11, 4, 4.8, 1.8, 16738013, 16771149);
        vis.bubbleText.setPosition(9.5, 0);
        vis.bubbleText.setFontSize(13);
        vis.bubbleText.setText(String(destRoom));
        vis.bubbleText.setColor("#ffe84d");
        return;
      }
      const borderCol = ch.alerted ? 16731533 : 6091496;
      const arrowCol = ch.alerted ? 16765286 : 16769095;
      bg.fillStyle(borderCol, 0.16);
      bg.fillRoundedRect(-26, -15, 52, 30, 11);
      bg.fillStyle(1248822, 0.97);
      bg.fillRoundedRect(-23, -12, 46, 24, 9);
      bg.lineStyle(2, borderCol, 1);
      bg.strokeRoundedRect(-23, -12, 46, 24, 9);
      bg.fillStyle(1248822, 0.97);
      bg.fillTriangle(-11, 11, -17, 17, -4, 11);
      bg.lineStyle(1.8, borderCol, 1);
      bg.lineBetween(-11, 11, -17, 17);
      bg.lineBetween(-17, 17, -4, 11);
      bg.lineStyle(2.4, arrowCol, 1);
      bg.lineBetween(-16, 0, -6.5, 0);
      bg.fillStyle(arrowCol, 1);
      bg.fillTriangle(-3, 0, -8.5, -4.5, -8.5, 4.5);
      bg.fillStyle(1906509, 0.98);
      bg.fillRoundedRect(0, -9, 19, 18, 5);
      bg.lineStyle(1.3, borderCol, 0.85);
      bg.strokeRoundedRect(0, -9, 19, 18, 5);
      vis.bubbleText.setPosition(9.5, 0);
      vis.bubbleText.setFontSize(13);
      vis.bubbleText.setText(String(destRoom));
      vis.bubbleText.setColor(ch.alerted ? "#ffb3ce" : "#c4fff9");
    }
    refreshCharacterIndicators() {
      const isThinking = this.puzzleState.phase === "thinking";
      const prediction = isThinking ? predictThinkingTurn(this.puzzleState) : null;
      for (const ch of this.puzzleState.characters) {
        const vis = this.charVisuals.get(ch.id);
        if (!vis) continue;
        const deferred = this.deferredConversionVisuals.get(ch.id);
        const showAlert = deferred ? deferred.wasAlerted : ch.kind === "human" && ch.alerted;
        vis.alertBadge.setVisible(showAlert);
        if (isThinking && ch.kind === "human" && ch.targetRoom !== null) {
          const effectiveDest = prediction?.humanEffectiveRooms.get(ch.id) ?? ch.targetRoom;
          const isBreeding = prediction?.breedingHumanIds.has(ch.id) ?? false;
          this.renderDestinationBubble(vis, ch, effectiveDest, isBreeding);
          vis.bubble.setVisible(true);
        } else if (isThinking && ch.kind === "alien" && ch.targetRoom !== null) {
          this.renderDestinationBubble(vis, ch, ch.targetRoom, false);
          vis.bubble.setVisible(true);
        } else {
          vis.bubble.setVisible(false);
        }
        if (ch.kind === "alien") {
          const r = Math.max(16, vis.baseScale * 116);
          const hasAlienBubble = ch.targetRoom !== null;
          vis.orderBadge.setPosition(
            hasAlienBubble ? -r * 0.82 : 0,
            -r * 1.24
          );
        }
        const showAlienOrder = isThinking && this.puzzleState.screen === "playing" && ch.kind === "alien" && (this.hoveredCharId === ch.id || this.draggingAlienId === ch.id);
        vis.orderBadge.setVisible(showAlienOrder);
        if (this.puzzleState.phase !== "result") {
          vis.statusTag.setVisible(false);
        }
      }
    }
    distToSegment(px, py, x1, y1, x2, y2) {
      const vx = x2 - x1;
      const vy = y2 - y1;
      const lenSq = vx * vx + vy * vy;
      if (lenSq < 1e-4) return Math.hypot(px - x1, py - y1);
      const t = import_phaser.default.Math.Clamp(((px - x1) * vx + (py - y1) * vy) / lenSq, 0, 1);
      return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
    }
    startAlienDrag(unit, pointer) {
      this.draggingAlienId = unit.id;
      this.dragPath = [unit.room];
      this.lastDragX = pointer.x;
      this.lastDragPointerX = pointer.x;
      this.lastDragPointerY = pointer.y;
      this.audio.play("pickup");
      const vis = this.charVisuals.get(unit.id);
      const scale = vis ? vis.baseScale * 1.15 : 0.28;
      const { key: texKey, frame } = this.getCharTextureAndFrame(unit, vis ? vis.variantIndex : 0);
      if (vis) vis.sprite.setAlpha(0.4);
      this.dragGhost?.destroy();
      this.dragGhost = this.add.image(pointer.x, pointer.y, texKey, frame).setScale(scale * 0.92, scale * 1.12).setAlpha(0.95).setDepth(20);
      this.updateDragHoverRoom(pointer.x, pointer.y);
      this.redrawBoard();
    }
    handlePointerMove(pointer) {
      if (!this.draggingAlienId || !this.dragGhost) return;
      const dx = pointer.x - this.lastDragX;
      this.lastDragX = pointer.x;
      this.dragGhost.setPosition(pointer.x, pointer.y);
      const targetAngle = import_phaser.default.Math.Clamp(dx * 1.2, -16, 16);
      this.dragGhost.setAngle(import_phaser.default.Math.Linear(this.dragGhost.angle, targetAngle, 0.35));
      this.updateDragHoverRoom(pointer.x, pointer.y);
      this.lastDragPointerX = pointer.x;
      this.lastDragPointerY = pointer.y;
      this.redrawBoard();
    }
    updateDragHoverRoom(x, y) {
      let found = null;
      for (const rb of this.roomBounds.values()) {
        if (x >= rb.left && x <= rb.left + rb.size && y >= rb.top && y <= rb.top + rb.size) {
          found = rb.id;
          break;
        }
      }
      this.dragHoverRoom = found;
      if (found !== null && this.draggingAlienId) {
        const unit = this.puzzleState.characters.find((c) => c.id === this.draggingAlienId);
        if (unit) {
          const prevX = this.lastDragPointerX;
          const prevY = this.lastDragPointerY;
          this.dragPath = advanceDragPath(this.dragPath, found, unit.room, (roomId) => {
            const rb = this.roomBounds.get(roomId);
            if (!rb) return Number.MAX_SAFE_INTEGER;
            return this.distToSegment(rb.cx, rb.cy, prevX, prevY, x, y);
          });
        }
      }
    }
    handlePointerUp(pointer) {
      if (!this.draggingAlienId) return;
      const unitId = this.draggingAlienId;
      const draggedUnit = this.puzzleState.characters.find((c) => c.id === unitId);
      this.updateDragHoverRoom(pointer.x, pointer.y);
      const targetRoom = this.dragHoverRoom;
      const customRoute = this.dragPath.length >= 2 && targetRoom !== null && this.dragPath[this.dragPath.length - 1] === targetRoom ? [...this.dragPath] : void 0;
      this.cancelDrag();
      this.selectedAlienId = null;
      if (targetRoom !== null) {
        if (this.puzzleState.mode !== "survival") {
          if (this.puzzleState.mode === "tutorial" && this.puzzleState.tutorial?.highlightRoom && targetRoom !== this.puzzleState.tutorial.highlightRoom && draggedUnit && targetRoom !== draggedUnit.room) {
            this.audio.play("bonk");
            this.hooks.onToast(`\u90E8\u5C4B${this.puzzleState.tutorial.highlightRoom}\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3088\u3046\uFF01`);
          } else {
            const res = redirectAlien(this.puzzleState, unitId, targetRoom, customRoute);
            if (res.ok) {
              if (res.opDelta !== void 0 && res.opDelta < 0) {
                this.audio.play("click");
                this.pulseRoomEffect(targetRoom, 6091496);
              } else {
                this.audio.play("redirect");
                this.pulseRoomEffect(targetRoom, 6094638);
              }
              const vis = this.charVisuals.get(unitId);
              if (vis) this.playJellyLandBounce(vis);
              refreshTutorialMeta(this.puzzleState);
              this.hooks.onStateChanged(this.puzzleState);
            } else if (res.reason) {
              this.audio.play("bonk");
              this.hooks.onToast(res.reason);
            }
          }
        }
        if (draggedUnit && targetRoom !== draggedUnit.room && this.hoveredCharId === unitId) {
          this.hoveredCharId = null;
        }
      } else if (this.hoveredCharId === unitId) {
        this.hoveredCharId = null;
      }
      this.refreshCharacterIndicators();
      this.redrawBoard();
    }
    cancelDrag() {
      if (this.draggingAlienId) {
        const vis = this.charVisuals.get(this.draggingAlienId);
        if (vis) vis.sprite.setAlpha(1);
      }
      this.draggingAlienId = null;
      this.dragHoverRoom = null;
      this.dragPath = [];
      if (this.dragGhost) {
        this.dragGhost.destroy();
        this.dragGhost = null;
      }
    }
    redrawBoard() {
      const g = this.boardGraphics;
      g.clear();
      const isThinking = this.puzzleState.phase === "thinking";
      const isInteractiveThinking = isThinking && this.puzzleState.screen === "playing";
      const draggingAlien = this.draggingAlienId ? this.puzzleState.characters.find((c) => c.id === this.draggingAlienId) : null;
      const visibleTraps = this.getVisibleTraps();
      for (const rb of this.roadBounds.values()) {
        const isBlocked = this.puzzleState.blockedRoads.has(rb.key);
        const hasTrap = visibleTraps.has(rb.key);
        const isHovered = this.hoveredRoad === rb.key && isInteractiveThinking && !this.draggingAlienId;
        const corridorThickness = Math.max(15, this.roomSize * 0.145);
        if (isBlocked) {
          g.fillStyle(16731533, isHovered ? 0.28 : 0.18);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.85, rb.x2 - rb.x1 + 4, corridorThickness * 1.7);
          } else {
            g.fillRect(rb.cx - corridorThickness * 0.85, rb.y1 - 2, corridorThickness * 1.7, rb.y2 - rb.y1 + 4);
          }
          g.fillStyle(3543083, 0.94);
          if (rb.horizontal) {
            g.fillRect(rb.x1 - 2, rb.cy - corridorThickness / 2, rb.x2 - rb.x1 + 4, corridorThickness);
          } else {
            g.fillRect(rb.cx - corridorThickness / 2, rb.y1 - 2, corridorThickness, rb.y2 - rb.y1 + 4);
          }
          const railOffset = corridorThickness * 0.42;
          g.lineStyle(isHovered ? 2.5 : 2, isHovered ? 16745134 : hasTrap ? 16758531 : 16731533, 0.95);
          if (rb.horizontal) {
            g.lineBetween(rb.x1, rb.cy - railOffset, rb.x2, rb.cy - railOffset);
            g.lineBetween(rb.x1, rb.cy + railOffset, rb.x2, rb.cy + railOffset);
          } else {
            g.lineBetween(rb.cx - railOffset, rb.y1, rb.cx - railOffset, rb.y2);
            g.lineBetween(rb.cx + railOffset, rb.y1, rb.cx + railOffset, rb.y2);
          }
          const baseBr = Math.max(11, Math.min(this.roadGap * 0.34, this.roomSize * 0.105));
          const br = isHovered ? baseBr * 1.12 : baseBr;
          const liftY = isHovered ? -1 : 0;
          const cornerR = br * 0.58;
          g.fillStyle(isHovered ? 6091496 : hasTrap ? 16769095 : 16731533, isHovered ? 0.32 : hasTrap ? 0.28 : 0.22);
          g.fillRoundedRect(rb.cx - br - 4, rb.cy + liftY - br - 4, (br + 4) * 2, (br + 4) * 2, cornerR + 3);
          g.fillStyle(6032942, 0.98);
          g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br + 2.5, br * 2, br * 2, cornerR);
          g.fillStyle(isHovered ? 3871282 : 2492702, 0.98);
          g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);
          g.lineStyle(1.2, 16777215, 0.25);
          g.lineBetween(rb.cx - br * 0.48, rb.cy + liftY - br + 2.5, rb.cx + br * 0.48, rb.cy + liftY - br + 2.5);
          g.lineStyle(2.4, isHovered || hasTrap ? 16769095 : 16758531, 1);
          g.strokeRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);
          if (isHovered) {
            g.lineStyle(1.6, 6091496, 0.95);
            g.strokeRoundedRect(rb.cx - br - 2.5, rb.cy + liftY - br - 2.5, (br + 2.5) * 2, (br + 2.5) * 2, cornerR + 2);
          }
          g.lineStyle(3.1, isHovered ? 16777215 : 16735370, 1);
          const cr = br * 0.46;
          g.lineBetween(rb.cx - cr, rb.cy + liftY - cr, rb.cx + cr, rb.cy + liftY + cr);
          g.lineBetween(rb.cx - cr, rb.cy + liftY + cr, rb.cx + cr, rb.cy + liftY - cr);
          if (hasTrap) {
            const badgeR = Math.max(7.5, br * 0.62);
            const bx = rb.cx + (rb.horizontal ? br * 0.85 : br * 1.15);
            const by = rb.cy + liftY + (rb.horizontal ? -br * 1.15 : -br * 0.85);
            g.fillStyle(16769095, 0.3);
            g.fillCircle(bx, by, badgeR * 1.45);
            g.fillStyle(2628612, 0.98);
            g.fillCircle(bx, by, badgeR);
            g.lineStyle(1.6, 16769095, 1);
            g.strokeCircle(bx, by, badgeR);
            this.drawMineIcon(g, bx, by, badgeR * 0.72);
          }
        } else {
          if (hasTrap) {
            g.fillStyle(16769095, isHovered ? 0.34 : 0.24);
            if (rb.horizontal) {
              g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.92, rb.x2 - rb.x1 + 4, corridorThickness * 1.84);
            } else {
              g.fillRect(rb.cx - corridorThickness * 0.92, rb.y1 - 2, corridorThickness * 1.84, rb.y2 - rb.y1 + 4);
            }
            g.fillStyle(16758531, isHovered ? 0.3 : 0.18);
            if (rb.horizontal) {
              g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.62, rb.x2 - rb.x1 + 4, corridorThickness * 1.24);
            } else {
              g.fillRect(rb.cx - corridorThickness * 0.62, rb.y1 - 2, corridorThickness * 1.24, rb.y2 - rb.y1 + 4);
            }
            g.fillStyle(3351558, 0.96);
            if (rb.horizontal) {
              g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.4, rb.x2 - rb.x1 + 4, corridorThickness * 0.8);
            } else {
              g.fillRect(rb.cx - corridorThickness * 0.4, rb.y1 - 2, corridorThickness * 0.8, rb.y2 - rb.y1 + 4);
            }
            const railOffset = corridorThickness * 0.4;
            g.lineStyle(isHovered ? 2.8 : 2.3, isHovered ? 16772986 : 16769095, 0.98);
            if (rb.horizontal) {
              g.lineBetween(rb.x1, rb.cy - railOffset, rb.x2, rb.cy - railOffset);
              g.lineBetween(rb.x1, rb.cy + railOffset, rb.x2, rb.cy + railOffset);
            } else {
              g.lineBetween(rb.cx - railOffset, rb.y1, rb.cx - railOffset, rb.y2);
              g.lineBetween(rb.cx + railOffset, rb.y1, rb.cx + railOffset, rb.y2);
            }
            g.lineStyle(1.6, 16758531, 0.7);
            for (const frac of [0.22, 0.78]) {
              const hx = import_phaser.default.Math.Linear(rb.x1, rb.x2, frac);
              const hy = import_phaser.default.Math.Linear(rb.y1, rb.y2, frac);
              const tick = corridorThickness * 0.25;
              if (rb.horizontal) {
                g.lineBetween(hx, hy - tick, hx, hy + tick);
              } else {
                g.lineBetween(hx - tick, hy, hx + tick, hy);
              }
            }
          } else {
            g.fillStyle(11032055, isHovered ? 0.24 : 0.11);
            if (rb.horizontal) {
              g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.82, rb.x2 - rb.x1 + 4, corridorThickness * 1.64);
            } else {
              g.fillRect(rb.cx - corridorThickness * 0.82, rb.y1 - 2, corridorThickness * 1.64, rb.y2 - rb.y1 + 4);
            }
            g.fillStyle(3729663, isHovered ? 0.24 : 0.08);
            if (rb.horizontal) {
              g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.56, rb.x2 - rb.x1 + 4, corridorThickness * 1.12);
            } else {
              g.fillRect(rb.cx - corridorThickness * 0.56, rb.y1 - 2, corridorThickness * 1.12, rb.y2 - rb.y1 + 4);
            }
            g.fillStyle(1446972, 0.95);
            if (rb.horizontal) {
              g.fillRect(rb.x1 - 2, rb.cy - corridorThickness * 0.38, rb.x2 - rb.x1 + 4, corridorThickness * 0.76);
            } else {
              g.fillRect(rb.cx - corridorThickness * 0.38, rb.y1 - 2, corridorThickness * 0.76, rb.y2 - rb.y1 + 4);
            }
            const lineCol = isHovered ? 16743080 : 4777471;
            g.lineStyle(isHovered ? 2.5 : 1.9, lineCol, isHovered ? 0.98 : 0.82);
            const railOffset = corridorThickness * 0.38;
            if (rb.horizontal) {
              g.lineBetween(rb.x1, rb.cy - railOffset, rb.x2, rb.cy - railOffset);
              g.lineBetween(rb.x1, rb.cy + railOffset, rb.x2, rb.cy + railOffset);
            } else {
              g.lineBetween(rb.cx - railOffset, rb.y1, rb.cx - railOffset, rb.y2);
              g.lineBetween(rb.cx + railOffset, rb.y1, rb.cx + railOffset, rb.y2);
            }
          }
          if (isThinking) {
            const baseBr = Math.max(10.5, Math.min(this.roadGap * 0.32, this.roomSize * 0.098));
            const br = isHovered ? baseBr * 1.13 : baseBr;
            const liftY = isHovered ? -1.2 : 0;
            const cornerR = br * 0.55;
            const haloCol = hasTrap ? 16769095 : isHovered ? 16735370 : 3729663;
            g.fillStyle(haloCol, hasTrap ? isHovered ? 0.44 : 0.34 : isHovered ? 0.32 : 0.18);
            g.fillRoundedRect(rb.cx - br - 4, rb.cy + liftY - br - 4, (br + 4) * 2, (br + 4) * 2, cornerR + 3);
            const lipCol = hasTrap ? isHovered ? 9058824 : 8739328 : isHovered ? 8001088 : 1005176;
            g.fillStyle(lipCol, 0.98);
            g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br + 2.8, br * 2, br * 2, cornerR);
            const faceCol = hasTrap ? isHovered ? 4530700 : 3351556 : isHovered ? 3871544 : 1911142;
            g.fillStyle(faceCol, 0.98);
            g.fillRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);
            g.lineStyle(1.3, 16777215, isHovered ? 0.38 : 0.28);
            g.lineBetween(rb.cx - br * 0.48, rb.cy + liftY - br + 2.4, rb.cx + br * 0.48, rb.cy + liftY - br + 2.4);
            const btnBorderCol = hasTrap ? isHovered ? 16745134 : 16769095 : isHovered ? 16743080 : 6091496;
            g.lineStyle(hasTrap || isHovered ? 2.4 : 2, btnBorderCol, 1);
            g.strokeRoundedRect(rb.cx - br, rb.cy + liftY - br, br * 2, br * 2, cornerR);
            if (isHovered) {
              if (hasTrap) {
                this.drawMineIcon(g, rb.cx, rb.cy + liftY, br * 0.56);
              }
              g.lineStyle(2.6, isHovered && hasTrap ? 16735370 : 16765286, 0.96);
              const cr = br * 0.42;
              g.lineBetween(rb.cx - cr, rb.cy + liftY - cr, rb.cx + cr, rb.cy + liftY + cr);
              g.lineBetween(rb.cx - cr, rb.cy + liftY + cr, rb.cx + cr, rb.cy + liftY - cr);
            } else if (hasTrap) {
              this.drawMineIcon(g, rb.cx, rb.cy + liftY, br * 0.64);
            } else {
              g.lineStyle(2, 9370111, 0.92);
              const barHalf = br * 0.36;
              const barSep = br * 0.24;
              if (rb.horizontal) {
                g.lineBetween(rb.cx - barSep, rb.cy + liftY - barHalf, rb.cx - barSep, rb.cy + liftY + barHalf);
                g.lineBetween(rb.cx + barSep, rb.cy + liftY - barHalf, rb.cx + barSep, rb.cy + liftY + barHalf);
              } else {
                g.lineBetween(rb.cx - barHalf, rb.cy + liftY - barSep, rb.cx + barHalf, rb.cy + liftY - barSep);
                g.lineBetween(rb.cx - barHalf, rb.cy + liftY + barSep, rb.cx + barHalf, rb.cy + liftY + barSep);
              }
            }
          } else if (hasTrap) {
            const mineR = Math.max(8, Math.min(this.roadGap * 0.3, this.roomSize * 0.088));
            g.fillStyle(16769095, 0.32);
            g.fillCircle(rb.cx, rb.cy, mineR * 1.6);
            g.fillStyle(2628612, 0.97);
            g.fillCircle(rb.cx, rb.cy, mineR * 1.12);
            g.lineStyle(2, 16769095, 1);
            g.strokeCircle(rb.cx, rb.cy, mineR * 1.12);
            this.drawMineIcon(g, rb.cx, rb.cy, mineR * 0.72);
          } else {
            g.fillStyle(9133302, 0.32);
            for (const frac of [0.28, 0.5, 0.72]) {
              const dx = import_phaser.default.Math.Linear(rb.x1, rb.x2, frac);
              const dy = import_phaser.default.Math.Linear(rb.y1, rb.y2, frac);
              g.fillCircle(dx, dy, 2);
            }
          }
        }
      }
      for (const rb of this.roomBounds.values()) {
        const isDragTargetValid = draggingAlien !== void 0 && draggingAlien !== null && rb.id !== draggingAlien.room && this.dragHoverRoom === rb.id;
        const isOnDragPath = draggingAlien !== void 0 && draggingAlien !== null && rb.id !== draggingAlien.room && rb.id !== this.dragHoverRoom && this.dragPath.includes(rb.id);
        const isDragCandidate = draggingAlien !== void 0 && draggingAlien !== null && rb.id !== draggingAlien.room;
        const isRefundRoom = draggingAlien !== void 0 && draggingAlien !== null && draggingAlien.redirectedThisTurn && draggingAlien.initialTargetRoom === rb.id && (this.dragHoverRoom === rb.id ? routesEqual(this.dragPath, draggingAlien.initialRoute) : isRoutePrefix(this.dragPath, draggingAlien.initialRoute));
        const rad = Math.round(import_phaser.default.Math.Clamp(this.roomSize * 0.14, 12, 18));
        const isSurvivalDrag = this.puzzleState.mode === "survival";
        const dragPrimaryCol = isSurvivalDrag ? 16735400 : 6094638;
        const dragPathCol = isSurvivalDrag ? 16742344 : 7208775;
        const dragCandCol = isSurvivalDrag ? 16745920 : 9240422;
        const dragRefundCol = isSurvivalDrag ? 16769095 : 6091496;
        if (isDragTargetValid) {
          const hoverCol = isRefundRoom ? dragRefundCol : dragPrimaryCol;
          g.fillStyle(hoverCol, 0.14);
          g.fillRoundedRect(rb.left - 9, rb.top - 9, rb.size + 18, rb.size + 18, rad + 6);
          g.fillStyle(hoverCol, 0.22);
          g.fillRoundedRect(rb.left - 4, rb.top - 4, rb.size + 8, rb.size + 8, rad + 3);
        } else if (isOnDragPath) {
          g.fillStyle(dragPrimaryCol, 0.17);
          g.fillRoundedRect(rb.left - 6, rb.top - 6, rb.size + 12, rb.size + 12, rad + 4);
        } else if (isDragCandidate) {
          g.fillStyle(isRefundRoom ? dragRefundCol : dragPrimaryCol, isRefundRoom ? 0.14 : 0.09);
          g.fillRoundedRect(rb.left - 5, rb.top - 5, rb.size + 10, rb.size + 10, rad + 4);
        } else {
          g.fillStyle(11032055, 0.09);
          g.fillRoundedRect(rb.left - 7, rb.top - 7, rb.size + 14, rb.size + 14, rad + 5);
          g.fillStyle(3729663, 0.1);
          g.fillRoundedRect(rb.left - 3, rb.top - 3, rb.size + 6, rb.size + 6, rad + 2);
        }
        g.fillStyle(1381434, 0.94);
        g.fillRoundedRect(rb.left, rb.top, rb.size, rb.size, rad);
        const deckPad = Math.max(5, Math.round(this.roomSize * 0.055));
        g.fillStyle(1907277, 0.55);
        g.fillRoundedRect(
          rb.left + deckPad,
          rb.top + deckPad,
          rb.size - deckPad * 2,
          rb.size - deckPad * 2,
          Math.max(6, rad - 5)
        );
        g.lineStyle(1.2, 6048696, 0.45);
        g.strokeRoundedRect(
          rb.left + deckPad,
          rb.top + deckPad,
          rb.size - deckPad * 2,
          rb.size - deckPad * 2,
          Math.max(6, rad - 5)
        );
        const rivetInset = Math.max(9, Math.round(this.roomSize * 0.095));
        g.fillStyle(12156159, 0.42);
        g.fillCircle(rb.left + rivetInset, rb.top + rb.size - rivetInset, 2);
        g.fillCircle(rb.left + rb.size - rivetInset, rb.top + rb.size - rivetInset, 2);
        if (!isDragTargetValid && !isDragCandidate) {
          g.lineStyle(3.2, 11032055, 0.25);
          g.strokeRoundedRect(rb.left - 1, rb.top - 1, rb.size + 2, rb.size + 2, rad + 1);
        }
        const borderCol = isDragTargetValid ? isRefundRoom ? dragRefundCol : dragPrimaryCol : isOnDragPath ? dragPathCol : isDragCandidate ? isRefundRoom ? dragRefundCol : dragCandCol : 4581631;
        const borderAlpha = isDragTargetValid ? 1 : isOnDragPath ? 0.95 : isDragCandidate ? 0.82 : 0.85;
        g.lineStyle(isDragTargetValid ? 3.2 : isOnDragPath ? 2.6 : 2.2, borderCol, borderAlpha);
        g.strokeRoundedRect(rb.left, rb.top, rb.size, rb.size, rad);
        const chipPad = Math.max(4, Math.round(this.roomSize * 0.045));
        const chipSize = Math.max(20, this.roomSize * 0.175);
        const chipRad = Math.max(6, Math.round(chipSize * 0.35));
        g.fillStyle(1774920, 0.97);
        g.fillRoundedRect(rb.left + chipPad, rb.top + chipPad, chipSize, chipSize, chipRad);
        g.lineStyle(1.5, 8319999, 0.75);
        g.strokeRoundedRect(rb.left + chipPad, rb.top + chipPad, chipSize, chipSize, chipRad);
      }
      this.updateRoadHoverTooltip();
      this.updateAlertHoverTooltip();
      this.redrawRoutes();
    }
    clearHoverTooltips() {
      this.hoveredRoad = null;
      this.hoveredCharId = null;
      if (this.roadHoverTooltip) this.roadHoverTooltip.setVisible(false);
      if (this.alertHoverTooltip) this.alertHoverTooltip.setVisible(false);
      this.refreshCharacterIndicators();
      this.redrawRoutes();
    }
    updateAlertHoverTooltip() {
      if (!this.alertHoverTooltip) return;
      const show = this.hoveredCharId !== null && this.puzzleState.screen === "playing" && this.puzzleState.phase === "thinking" && !this.draggingAlienId && !this.hooks.isRulesOpen();
      if (!show || !this.hoveredCharId) {
        this.alertHoverTooltip.setVisible(false);
        return;
      }
      const ch = this.puzzleState.characters.find((c) => c.id === this.hoveredCharId);
      const vis = this.charVisuals.get(this.hoveredCharId);
      if (!ch || ch.kind !== "human" || !ch.alerted || !vis) {
        this.alertHoverTooltip.setVisible(false);
        return;
      }
      const label = "\u8B66\u6212\u30E2\u30FC\u30C9\uFF1A\u4E00\u756A\u6700\u521D\u306B\u901A\u3063\u305F\u9053\u306B\u5730\u96F7\u3092\u4ED5\u639B\u3051\u307E\u3059";
      const maxWrapW = Math.max(200, this.scale.width - 48);
      this.alertHoverTooltipText.setWordWrapWidth(maxWrapW, true);
      this.alertHoverTooltipText.setText(label);
      const padX = 12;
      const padY = 7;
      const w = Math.ceil(this.alertHoverTooltipText.width) + padX * 2;
      const h = Math.ceil(this.alertHoverTooltipText.height) + padY * 2;
      this.alertHoverTooltipBg.clear();
      this.alertHoverTooltipBg.fillStyle(16731533, 0.22);
      this.alertHoverTooltipBg.fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 12);
      this.alertHoverTooltipBg.fillStyle(1772334, 0.96);
      this.alertHoverTooltipBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.alertHoverTooltipBg.lineStyle(1.8, 16731533, 0.98);
      this.alertHoverTooltipBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      const r = Math.max(16, vis.baseScale * 116);
      const { topSafe, bottomSafe, sideSafe } = this.getSafeInsets(this.scale.width, this.scale.height, 3, 3);
      const marginX = Math.max(12, sideSafe);
      let ty = vis.container.y + r + 14 + h / 2;
      if (ty + h / 2 > this.scale.height - bottomSafe) {
        ty = vis.container.y - r - 28 - h / 2;
      }
      ty = import_phaser.default.Math.Clamp(ty, topSafe + h / 2, this.scale.height - bottomSafe - h / 2);
      const tx = import_phaser.default.Math.Clamp(vis.container.x, marginX + w / 2, this.scale.width - marginX - w / 2);
      this.alertHoverTooltip.setPosition(tx, ty).setVisible(true);
    }
    updateRoadHoverTooltip() {
      if (!this.roadHoverTooltip) return;
      const show = this.hoveredRoad !== null && this.puzzleState.phase === "thinking" && this.puzzleState.screen === "playing" && !this.draggingAlienId;
      if (!show || !this.hoveredRoad) {
        this.roadHoverTooltip.setVisible(false);
        return;
      }
      const rb = this.roadBounds.get(this.hoveredRoad);
      if (!rb) {
        this.roadHoverTooltip.setVisible(false);
        return;
      }
      const isBlocked = this.puzzleState.blockedRoads.has(rb.key);
      const hasTrap = this.getVisibleTraps().has(rb.key);
      const baseLabel = isBlocked ? "\u89E3\u9664 (+1)" : "\u5C01\u9396 (-1)";
      const label = hasTrap ? `${baseLabel} \u30FB \u5730\u96F7\u3042\u308A` : baseLabel;
      const borderCol = isBlocked ? 6091496 : hasTrap ? 16769095 : 16735370;
      const textCol = isBlocked ? "#a8fff6" : hasTrap ? "#fff3a8" : "#ffd6e6";
      this.roadHoverTooltipText.setText(label).setColor(textCol);
      const padX = 8;
      const w = Math.max(62, Math.ceil(this.roadHoverTooltipText.width) + padX * 2);
      const h = 21;
      this.roadHoverTooltipBg.clear();
      this.roadHoverTooltipBg.fillStyle(1183027, 0.96);
      this.roadHoverTooltipBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.roadHoverTooltipBg.lineStyle(1.6, borderCol, 0.95);
      this.roadHoverTooltipBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      const offsetY = -Math.max(24, this.roomSize * 0.19);
      const { topSafe, bottomSafe, sideSafe } = this.getSafeInsets(this.scale.width, this.scale.height, 3, 3);
      const marginX = Math.max(10, sideSafe);
      const tx = import_phaser.default.Math.Clamp(rb.cx, marginX + w / 2, this.scale.width - marginX - w / 2);
      const ty = import_phaser.default.Math.Clamp(rb.cy + offsetY, topSafe + h / 2, this.scale.height - bottomSafe - h / 2);
      this.roadHoverTooltip.setPosition(tx, ty).setVisible(true);
    }
    redrawRoutes() {
      const rg = this.routeGraphics;
      rg.clear();
      if (this.puzzleState.phase !== "thinking") return;
      if (this.draggingAlienId) {
        const unit = this.puzzleState.characters.find((c) => c.id === this.draggingAlienId);
        if (unit) {
          const isSurvival = this.puzzleState.mode === "survival";
          const baseCol = isSurvival ? unit.alerted ? 16731533 : 62932 : 3800852;
          const refundCol = isSurvival ? 16769095 : 6091496;
          if (this.dragPath.length >= 2) {
            const isRefundPreview = unit.redirectedThisTurn && this.dragHoverRoom === unit.initialTargetRoom && routesEqual(this.dragPath, unit.initialRoute);
            const previewColor = isRefundPreview ? refundCol : baseCol;
            this.drawRoutePath(rg, this.dragPath, previewColor, 0.96, 4, 0);
          } else if (unit.route.length >= 2) {
            this.drawRoutePath(rg, unit.route, baseCol, 0.85, 3.4, 0);
          }
        }
        return;
      }
      if (!this.hoveredCharId) return;
      const ch = this.puzzleState.characters.find((c) => c.id === this.hoveredCharId);
      if (!ch || ch.route.length < 2) return;
      if (ch.kind === "human") {
        const col = ch.alerted ? 16722541 : 62932;
        const { reachableRoute, blockedTail, effectiveRoom } = getEffectiveHumanRoute(
          ch,
          this.puzzleState.blockedRoads
        );
        if (blockedTail.length >= 2) {
          this.drawRoutePath(rg, blockedTail, col, 0.24, 2.4, 0);
        }
        if (reachableRoute.length >= 2) {
          this.drawRoutePath(rg, reachableRoute, col, 0.94, 3.4, 0);
        } else {
          const stayRb = this.roomBounds.get(effectiveRoom);
          if (stayRb) {
            rg.fillStyle(col, 0.94);
            rg.fillCircle(stayRb.cx, stayRb.cy, 5.5);
          }
        }
      } else {
        this.drawRoutePath(rg, ch.route, 3800852, 0.95, 3.6, 0);
      }
    }
    drawRoutePath(g, route, color, alpha, lineWidth, offset) {
      if (route.length < 2) return;
      g.lineStyle(lineWidth, color, alpha);
      for (let i = 0; i < route.length - 1; i++) {
        const r1 = this.roomBounds.get(route[i]);
        const r2 = this.roomBounds.get(route[i + 1]);
        if (!r1 || !r2) continue;
        const horizontal = Math.abs(r1.cy - r2.cy) < 1;
        const ox = horizontal ? 0 : offset;
        const oy = horizontal ? offset : 0;
        const x1 = r1.cx + ox;
        const y1 = r1.cy + oy;
        const x2 = r2.cx + ox;
        const y2 = r2.cy + oy;
        this.drawDashedLine(g, x1, y1, x2, y2, 8, 6);
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const ax = x1 + (x2 - x1) * 0.62;
        const ay = y1 + (y2 - y1) * 0.62;
        const ah = Math.max(6, lineWidth * 2.4);
        g.fillStyle(color, alpha);
        g.fillTriangle(
          ax + Math.cos(angle) * ah,
          ay + Math.sin(angle) * ah,
          ax + Math.cos(angle + 2.4) * ah * 0.75,
          ay + Math.sin(angle + 2.4) * ah * 0.75,
          ax + Math.cos(angle - 2.4) * ah * 0.75,
          ay + Math.sin(angle - 2.4) * ah * 0.75
        );
      }
      const dest = this.roomBounds.get(route[route.length - 1]);
      if (dest) {
        const ox = offset;
        const oy = offset;
        g.fillStyle(color, alpha);
        g.fillCircle(dest.cx + ox, dest.cy + oy, Math.max(4, lineWidth * 1.4));
      }
    }
    drawDashedLine(g, x1, y1, x2, y2, dashLen, gapLen) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      const ux = dx / dist;
      const uy = dy / dist;
      let pos = 0;
      while (pos < dist) {
        const end = Math.min(pos + dashLen, dist);
        g.lineBetween(x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end);
        pos += dashLen + gapLen;
      }
    }
    drawStar(g, cx, cy, points, outerR, innerR, fillCol, strokeCol) {
      const coords = [];
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = i * Math.PI / points - Math.PI / 2;
        coords.push(new import_phaser.default.Math.Vector2(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r));
      }
      g.fillStyle(fillCol, 1);
      g.fillPoints(coords, true);
      g.lineStyle(1.5, strokeCol, 0.9);
      g.strokePoints(coords, true);
    }
    drawMineIcon(g, cx, cy, r) {
      const spikeStroke = Math.max(1.6, r * 0.24);
      g.lineStyle(spikeStroke, 16769095, 1);
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        g.lineBetween(
          cx + Math.cos(angle) * (r * 0.48),
          cy + Math.sin(angle) * (r * 0.48),
          cx + Math.cos(angle) * (r * 1.16),
          cy + Math.sin(angle) * (r * 1.16)
        );
      }
      g.fillStyle(16758531, 1);
      g.fillCircle(cx, cy, r * 0.68);
      g.lineStyle(Math.max(1.2, r * 0.16), 16774557, 0.98);
      g.strokeCircle(cx, cy, r * 0.68);
      g.fillStyle(2364930, 0.96);
      g.fillCircle(cx, cy, r * 0.34);
      g.fillStyle(16769095, 1);
      g.fillCircle(cx, cy, r * 0.18);
      g.fillStyle(16777215, 0.9);
      g.fillCircle(cx - r * 0.24, cy - r * 0.24, Math.max(1.1, r * 0.12));
    }
    pulseRoadEffect(key, color) {
      const rb = this.roadBounds.get(key);
      if (!rb) return;
      const ring = this.add.circle(rb.cx, rb.cy, 8, color, 0.55).setDepth(14);
      const tw = this.tweens.add({
        targets: ring,
        radius: 30,
        alpha: 0,
        duration: 320,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      this.activeTweens.push(tw);
    }
    pulseRoomEffect(room, color) {
      const rb = this.roomBounds.get(room);
      if (!rb) return;
      const ring = this.add.rectangle(rb.cx, rb.cy, rb.size, rb.size).setStrokeStyle(4, color, 0.9).setDepth(14);
      const tw = this.tweens.add({
        targets: ring,
        scaleX: 1.12,
        scaleY: 1.12,
        alpha: 0,
        duration: 360,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      this.activeTweens.push(tw);
    }
    spawnHopSparkles(x, y, color) {
      for (let i = 0; i < 4; i++) {
        const angle = Math.PI * 2 * i / 4 + Math.random() * 0.7;
        const dist = 10 + Math.random() * 10;
        const dot = this.add.circle(x, y + 10, 2.5 + Math.random() * 1.5, color, 0.85).setDepth(7);
        const tw = this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * dist,
          y: y + 10 + Math.sin(angle) * dist * 0.55,
          scale: 0.1,
          alpha: 0,
          duration: 240,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
        this.activeTweens.push(tw);
      }
    }
    playJellyLandBounce(vis, onDone) {
      vis.isAnimating = true;
      const base = vis.baseScale;
      const tw = this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 260,
        onUpdate: (tween) => {
          if (!vis.sprite.active) return;
          const p = tween.getValue() ?? 0;
          const damp = Math.exp(-4.5 * p) * Math.cos(p * Math.PI * 2.5);
          const sx = base * (1 + 0.24 * damp);
          const sy = base * (1 - 0.22 * damp);
          vis.sprite.setScale(sx, sy);
          vis.sprite.setY(Math.max(0, 6 * damp));
        },
        onComplete: () => {
          vis.isAnimating = false;
          if (vis.sprite.active) {
            vis.sprite.setScale(vis.baseScale).setY(0).setAngle(0);
          }
          onDone?.();
        }
      });
      this.activeTweens.push(tw);
    }
    playJellyHop(vis, startX, startY, endX, endY, duration, sparkleColor, onComplete) {
      vis.isAnimating = true;
      const base = vis.baseScale;
      const dirSign = endX === startX ? 0 : endX > startX ? 1 : -1;
      const arcHeight = Math.max(20, this.roomSize * 0.2);
      const baseShadowSX = base * 3.1;
      const baseShadowSY = base * 2.7;
      this.spawnHopSparkles(startX, startY, sparkleColor);
      const tw = this.tweens.addCounter({
        from: 0,
        to: 1,
        duration,
        onUpdate: (tween) => {
          if (!vis.container.active || !vis.sprite.active) return;
          const t = tween.getValue() ?? 0;
          if (t < 0.16) {
            const p = Math.sin(t / 0.16 * Math.PI * 0.5);
            vis.container.setPosition(startX, startY);
            vis.sprite.setScale(base * (1 + 0.24 * p), base * (1 - 0.22 * p));
            vis.sprite.setY(5 * p);
            vis.sprite.setAngle(-dirSign * 4 * p);
            vis.shadow.setScale(baseShadowSX * (1 + 0.14 * p), baseShadowSY * (1 + 0.1 * p));
          } else if (t < 0.86) {
            const u = (t - 0.16) / 0.7;
            const easeU = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
            const arc = Math.sin(Math.PI * u) * arcHeight;
            vis.container.setPosition(
              import_phaser.default.Math.Linear(startX, endX, easeU),
              import_phaser.default.Math.Linear(startY, endY, easeU)
            );
            vis.sprite.setY(-arc);
            const stretch = Math.abs(Math.cos(Math.PI * u)) * 0.22;
            vis.sprite.setScale(base * (1 - stretch * 0.75), base * (1 + stretch));
            vis.sprite.setAngle(dirSign * Math.sin(Math.PI * u) * 9);
            const heightFrac = Math.sin(Math.PI * u);
            vis.shadow.setScale(
              baseShadowSX * (1 - 0.34 * heightFrac),
              baseShadowSY * (1 - 0.34 * heightFrac)
            );
          } else {
            const v = (t - 0.86) / 0.14;
            const impact = Math.sin(v * Math.PI);
            vis.container.setPosition(endX, endY);
            vis.sprite.setY(4 * impact);
            vis.sprite.setScale(base * (1 + 0.26 * impact), base * (1 - 0.24 * impact));
            vis.sprite.setAngle(0);
            vis.shadow.setScale(baseShadowSX * (1 + 0.16 * impact), baseShadowSY * (1 + 0.1 * impact));
          }
        },
        onComplete: () => {
          if (vis.container.active && vis.sprite.active) {
            vis.container.setPosition(endX, endY);
            vis.sprite.setScale(base).setY(0).setAngle(0);
            vis.shadow.setScale(baseShadowSX, baseShadowSY);
            this.spawnHopSparkles(endX, endY, sparkleColor);
          }
          vis.isAnimating = false;
          onComplete();
        }
      });
      this.activeTweens.push(tw);
    }
    playMovementAnimation(plan, onComplete) {
      this.refreshCharacterIndicators();
      this.updateAlertHoverTooltip();
      const maxHumanHops = plan.humanPlans.reduce((m, p) => Math.max(m, p.steps.length), 0);
      const maxAlienHops = plan.alienPlans.reduce((m, p) => Math.max(m, p.steps.length), 0);
      const maxHops = Math.max(maxHumanHops, maxAlienHops);
      const runSimultaneousHop = (hopIdx) => {
        if (this.isDestroyed) return;
        if (hopIdx >= maxHops) {
          for (const ap of plan.alienPlans) {
            const vis = this.charVisuals.get(ap.charId);
            if (vis) vis.orderBadge.setVisible(false);
          }
          this.layoutCharactersAnimated(() => {
            onComplete();
          });
          return;
        }
        const activeHumans = plan.humanPlans.filter((hp) => hopIdx < hp.steps.length);
        const activeAliens = plan.alienPlans.filter((ap) => hopIdx < ap.steps.length);
        const totalActive = activeHumans.length + activeAliens.length;
        if (totalActive === 0) {
          runSimultaneousHop(hopIdx + 1);
          return;
        }
        this.audio.play("hop");
        let finished = 0;
        const hopDuration = 300;
        const onActorDone = () => {
          finished++;
          if (finished >= totalActive) {
            runSimultaneousHop(hopIdx + 1);
          }
        };
        for (const hp of activeHumans) {
          const step = hp.steps[hopIdx];
          const vis = this.charVisuals.get(hp.charId);
          const ch = this.puzzleState.characters.find((c) => c.id === hp.charId);
          const fromRb = this.roomBounds.get(step.from);
          const toRb = this.roomBounds.get(step.to);
          if (!vis) {
            onActorDone();
            continue;
          }
          const startX = vis.container.x;
          const startY = vis.container.y;
          if (step.blocked) {
            const road = this.roadBounds.get(roadKey(step.from, step.to));
            const bumpX = (startX + road.cx) / 2;
            const bumpY = (startY + road.cy) / 2;
            const base = vis.baseScale;
            vis.isAnimating = true;
            let bonked = false;
            const tw = this.tweens.addCounter({
              from: 0,
              to: 1,
              duration: hopDuration,
              onUpdate: (tween) => {
                const t = tween.getValue() ?? 0;
                if (t < 0.44) {
                  const p = t / 0.44;
                  vis.container.setPosition(
                    import_phaser.default.Math.Linear(startX, bumpX, p),
                    import_phaser.default.Math.Linear(startY, bumpY, p)
                  );
                  vis.sprite.setY(-Math.sin(Math.PI * p) * 14);
                  vis.sprite.setScale(base * (1 - 0.12 * p), base * (1 + 0.14 * p));
                } else {
                  if (!bonked) {
                    bonked = true;
                    this.audio.play("bonk");
                    this.pulseRoadEffect(road.key, 16758531);
                    if (ch) {
                      const sheet = ch.alerted ? "humans_alert" : "humans_pastel";
                      vis.sprite.setTexture(sheet, 1);
                    }
                  }
                  const p = (t - 0.44) / 0.56;
                  vis.container.setPosition(
                    import_phaser.default.Math.Linear(bumpX, fromRb.cx, p),
                    import_phaser.default.Math.Linear(bumpY, fromRb.cy + this.roomSize * 0.08, p)
                  );
                  vis.sprite.setY(-Math.sin(Math.PI * p) * 11);
                  const squish = Math.exp(-5 * p) * Math.cos(p * Math.PI * 2);
                  vis.sprite.setScale(base * (1 - 0.24 * squish), base * (1 + 0.26 * squish));
                  vis.sprite.setAngle(12 * Math.sin(p * Math.PI * 2) * (1 - p));
                }
              },
              onComplete: () => {
                vis.isAnimating = false;
                if (ch) {
                  const { key, frame } = this.getCharTextureAndFrame(ch, vis.variantIndex);
                  vis.sprite.setTexture(key, frame);
                }
                vis.sprite.setScale(vis.baseScale).setY(0).setAngle(0);
                this.playJellyLandBounce(vis);
                onActorDone();
              }
            });
            this.activeTweens.push(tw);
          } else {
            const endX = toRb.cx;
            const endY = toRb.cy + this.roomSize * 0.08;
            const sparkleCol = ch?.alerted ? 16731533 : 7340009;
            let placedTrapMidHop = false;
            if (step.placedTrapOn) {
              const trapKey = step.placedTrapOn;
              const tm = this.time.delayedCall(Math.round(hopDuration * 0.45), () => {
                if (this.isDestroyed || placedTrapMidHop) return;
                placedTrapMidHop = true;
                this.visualTrapsOverride?.add(trapKey);
                this.redrawBoard();
                this.pulseRoadEffect(trapKey, 16769095);
              });
              this.resultTimers.push(tm);
            }
            this.playJellyHop(vis, startX, startY, endX, endY, hopDuration, sparkleCol, () => {
              if (step.placedTrapOn && !placedTrapMidHop) {
                placedTrapMidHop = true;
                this.visualTrapsOverride?.add(step.placedTrapOn);
                this.redrawBoard();
                this.pulseRoadEffect(step.placedTrapOn, 16769095);
              }
              if (hopIdx + 1 >= hp.steps.length) {
                this.playJellyLandBounce(vis);
              }
              onActorDone();
            });
          }
        }
        for (const ap of activeAliens) {
          const step = ap.steps[hopIdx];
          const vis = this.charVisuals.get(ap.charId);
          if (!vis) {
            onActorDone();
            continue;
          }
          vis.orderBadge.setVisible(false);
          const fromRb = this.roomBounds.get(step.from);
          const toRb = this.roomBounds.get(step.to);
          const startX = vis.container.x;
          const startY = vis.container.y;
          if (step.blocked) {
            const road = this.roadBounds.get(roadKey(step.from, step.to));
            const bumpX = (startX + road.cx) / 2;
            const bumpY = (startY + road.cy) / 2;
            const base = vis.baseScale;
            vis.isAnimating = true;
            let bonked = false;
            const tw = this.tweens.addCounter({
              from: 0,
              to: 1,
              duration: hopDuration,
              onUpdate: (tween) => {
                const t = tween.getValue() ?? 0;
                if (t < 0.44) {
                  const p = t / 0.44;
                  vis.container.setPosition(
                    import_phaser.default.Math.Linear(startX, bumpX, p),
                    import_phaser.default.Math.Linear(startY, bumpY, p)
                  );
                  vis.sprite.setY(-Math.sin(Math.PI * p) * 14);
                  vis.sprite.setScale(base * (1 - 0.12 * p), base * (1 + 0.14 * p));
                } else {
                  if (!bonked) {
                    bonked = true;
                    this.audio.play("bonk");
                    this.pulseRoadEffect(road.key, 16758531);
                    vis.sprite.setTexture("aliens", 1);
                  }
                  const p = (t - 0.44) / 0.56;
                  vis.container.setPosition(
                    import_phaser.default.Math.Linear(bumpX, fromRb.cx, p),
                    import_phaser.default.Math.Linear(bumpY, fromRb.cy + this.roomSize * 0.08, p)
                  );
                  vis.sprite.setY(-Math.sin(Math.PI * p) * 11);
                  const squish = Math.exp(-5 * p) * Math.cos(p * Math.PI * 2);
                  vis.sprite.setScale(base * (1 - 0.24 * squish), base * (1 + 0.26 * squish));
                  vis.sprite.setAngle(12 * Math.sin(p * Math.PI * 2) * (1 - p));
                }
              },
              onComplete: () => {
                vis.isAnimating = false;
                vis.sprite.setTexture("aliens", vis.variantIndex % 4);
                vis.sprite.setScale(vis.baseScale).setY(0).setAngle(0);
                this.playJellyLandBounce(vis);
                onActorDone();
              }
            });
            this.activeTweens.push(tw);
          } else if (step.triggeredTrapOn) {
            const triggeredKey = step.triggeredTrapOn;
            const road = this.roadBounds.get(triggeredKey);
            vis.isAnimating = true;
            vis.sprite.setTexture("aliens", 1);
            const tw = this.tweens.addCounter({
              from: 0,
              to: 1,
              duration: 220,
              onUpdate: (tween) => {
                const t = tween.getValue() ?? 0;
                const arc = Math.sin(Math.PI * t) * 16;
                vis.container.setPosition(
                  import_phaser.default.Math.Linear(startX, road.cx, t),
                  import_phaser.default.Math.Linear(startY, road.cy, t)
                );
                vis.sprite.setY(-arc);
              },
              onComplete: () => {
                this.audio.play("trap");
                this.visualTrapsOverride?.delete(triggeredKey);
                this.spawnTrapBurst(road.cx, road.cy);
                this.redrawBoard();
                const vanishTw = this.tweens.add({
                  targets: vis.container,
                  scaleX: 0,
                  scaleY: 0,
                  angle: 360,
                  alpha: 0,
                  duration: 260,
                  ease: "Back.easeIn",
                  onComplete: () => {
                    vis.container.destroy();
                    this.charVisuals.delete(ap.charId);
                    onActorDone();
                  }
                });
                this.activeTweens.push(vanishTw);
              }
            });
            this.activeTweens.push(tw);
          } else {
            const endX = toRb.cx;
            const endY = toRb.cy + this.roomSize * 0.08;
            vis.sprite.setTexture("aliens", 3);
            this.playJellyHop(vis, startX, startY, endX, endY, hopDuration, 6094638, () => {
              if (hopIdx + 1 >= ap.steps.length) {
                vis.orderBadge.setVisible(false);
                vis.sprite.setTexture("aliens", vis.variantIndex % 4);
                this.playJellyLandBounce(vis);
              }
              onActorDone();
            });
          }
        }
      };
      runSimultaneousHop(0);
    }
    layoutCharactersAnimated(onComplete) {
      const moves = [];
      for (const room of ALL_ROOMS) {
        const chars = this.puzzleState.characters.filter((c) => c.room === room);
        chars.forEach((ch, idx) => {
          const vis = this.charVisuals.get(ch.id);
          if (!vis) return;
          const slot = this.computeRoomSlot(room, idx, chars.length);
          vis.slotX = slot.x;
          vis.slotY = slot.y;
          vis.baseScale = slot.scale;
          moves.push({ vis, x: slot.x, y: slot.y, scale: slot.scale });
        });
      }
      if (moves.length === 0) {
        onComplete();
        return;
      }
      let done = 0;
      for (const m of moves) {
        const tw = this.tweens.add({
          targets: m.vis.container,
          x: m.x,
          y: m.y,
          duration: 180,
          ease: "Quad.easeOut",
          onComplete: () => {
            m.vis.sprite.setScale(m.scale);
            m.vis.shadow.setPosition(0, m.scale * 108).setScale(m.scale * 3.1, m.scale * 2.7);
            done++;
            if (done >= moves.length) onComplete();
          }
        });
        this.activeTweens.push(tw);
      }
    }
    spawnTrapBurst(x, y) {
      for (let i = 0; i < 12; i++) {
        const angle = Math.PI * 2 * i / 12;
        const dist = 26 + Math.random() * 20;
        const col = i % 2 === 0 ? 16769095 : 16742344;
        const star = this.add.star(x, y, 5, 3, 7.5, col, 1).setDepth(16);
        const tw = this.tweens.add({
          targets: star,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          scale: 0.2,
          alpha: 0,
          rotation: Math.PI,
          duration: 440,
          ease: "Cubic.easeOut",
          onComplete: () => star.destroy()
        });
        this.activeTweens.push(tw);
      }
    }
    getVisibleStateForUI() {
      if (this.deferredBirthCharIds.size === 0) {
        return this.puzzleState;
      }
      return {
        ...this.puzzleState,
        characters: this.puzzleState.characters.filter(
          (c) => !this.deferredBirthCharIds.has(c.id)
        )
      };
    }
    playResultAnimation(result, preResultAlerted = /* @__PURE__ */ new Map()) {
      const hasEvents = result.invadedRooms.length > 0 || result.birthRooms.length > 0 || result.newlyAlertedIds.length > 0;
      this.deferredConversionVisuals.clear();
      for (const cid of result.convertedCharIds) {
        this.deferredConversionVisuals.set(cid, {
          wasAlerted: preResultAlerted.get(cid) ?? false
        });
      }
      this.deferredBirthCharIds.clear();
      for (const cid of result.bornCharIds) {
        this.deferredBirthCharIds.add(cid);
      }
      const breedingHumanIds = /* @__PURE__ */ new Set();
      const birthRoomSet = new Set(result.birthRooms);
      for (const ch of this.puzzleState.characters) {
        if (ch.kind === "human" && birthRoomSet.has(ch.room) && !this.deferredBirthCharIds.has(ch.id)) {
          breedingHumanIds.add(ch.id);
        }
      }
      const affectionMs = 1500;
      if (result.birthRooms.length > 0) {
        result.birthRooms.forEach((room, idx) => {
          this.showRoomStatusTag(room, "\u8A95\u751F\u4E2D", 16742348, 16770807);
          this.playBreedingAffection(room, affectionMs, idx === 0);
        });
      }
      if (result.invadedRooms.length > 0) {
        const convertedSet = new Set(result.convertedCharIds);
        result.invadedRooms.forEach((room, idx) => {
          this.showRoomStatusTag(room, "\u4FB5\u7565\u4E2D", 16735400, 16769095);
          this.playInvasionStruggle(room, convertedSet, idx === 0);
        });
      }
      if (result.newlyAlertedIds.length > 0) {
        const alertDelay = result.invadedRooms.length > 0 ? 260 : 0;
        const tm = this.time.delayedCall(alertDelay, () => {
          if (this.isDestroyed) return;
          this.audio.play("alert");
          for (const cid of result.newlyAlertedIds) {
            const ch = this.puzzleState.characters.find((c) => c.id === cid);
            const vis = this.charVisuals.get(cid);
            if (ch && vis) {
              this.updateVisualAttachments(vis, ch);
              vis.alertBadge.setVisible(true);
              if (!breedingHumanIds.has(cid)) {
                vis.isAnimating = true;
                const tw = this.tweens.add({
                  targets: vis.container,
                  x: vis.slotX + 5,
                  y: vis.slotY - 5,
                  duration: 60,
                  yoyo: true,
                  repeat: 4,
                  onComplete: () => {
                    vis.isAnimating = false;
                    vis.container.setPosition(vis.slotX, vis.slotY);
                    this.playJellyLandBounce(vis);
                  }
                });
                this.activeTweens.push(tw);
              }
            }
          }
        });
        this.resultTimers.push(tm);
      }
      const holdMs = result.birthRooms.length > 0 ? 2350 : result.invadedRooms.length > 0 ? 2250 : hasEvents ? 900 : 450;
      const endTm = this.time.delayedCall(holdMs, () => {
        if (this.isDestroyed) return;
        this.deferredConversionVisuals.clear();
        this.deferredBirthCharIds.clear();
        for (const obj of this.resultVfxObjects) {
          if (obj && obj.active) obj.destroy();
        }
        this.resultVfxObjects = [];
        for (const tag of this.roomStatusTags.values()) {
          tag.destroy();
        }
        this.roomStatusTags.clear();
        for (const vis of this.charVisuals.values()) {
          vis.statusTag.setVisible(false);
        }
        if (this.puzzleState.mode === "tutorial") {
          if (prepareTutorialNextTurn(this.puzzleState)) {
            this.layoutCharactersInstant();
            this.redrawBoard();
            this.hooks.onStateChanged(this.puzzleState);
          } else {
            markTutorialStepCompleted(this.puzzleState);
            this.puzzleState.phase = "thinking";
            this.audio.play("victory");
            this.layoutCharactersInstant();
            this.redrawBoard();
            this.hooks.onStateChanged(this.puzzleState);
          }
        } else if (result.outcome === "victory") {
          this.puzzleState.screen = "gameover";
          this.puzzleState.outcome = "victory";
          this.audio.play("victory");
          this.startVictoryCelebration();
          this.hooks.onVictoryCleared(this.puzzleState.turn);
          this.hooks.onStateChanged(this.puzzleState);
        } else if (result.outcome === "defeat") {
          this.puzzleState.screen = "gameover";
          this.puzzleState.outcome = "defeat";
          this.audio.play("gameover");
          this.hooks.onStateChanged(this.puzzleState);
        } else {
          this.puzzleState.turn += 1;
          this.puzzleState.phase = "thinking";
          assignTurnDestinations(this.puzzleState);
          this.layoutCharactersInstant();
          this.redrawBoard();
          this.hooks.onStateChanged(this.puzzleState);
        }
      });
      this.resultTimers.push(endTm);
    }
    drawHeart(g, cx, cy, size, fillCol, strokeCol = 16777215, alpha = 1) {
      const pts = [];
      const steps = 24;
      for (let i = 0; i < steps; i++) {
        const t = i / steps * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push(new import_phaser.default.Math.Vector2(cx + hx / 16 * size, cy + hy / 16 * size));
      }
      g.fillStyle(fillCol, alpha);
      g.fillPoints(pts, true);
      g.lineStyle(Math.max(1.2, size * 0.14), strokeCol, alpha * 0.92);
      g.strokePoints(pts, true);
      g.fillStyle(16777215, alpha * 0.78);
      g.fillCircle(cx - size * 0.36, cy - size * 0.28, Math.max(1.1, size * 0.14));
    }
    spawnBreedingHeart(x, y, size, color, riseDist = 38) {
      const heart = this.add.graphics().setPosition(x, y).setDepth(15).setScale(0.25);
      this.drawHeart(heart, 0, 0, size, color, 16773370, 1);
      this.resultVfxObjects.push(heart);
      const swayAmp = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 5);
      const swayFreq = 2 + Math.random() * 1.5;
      const duration = 680 + Math.random() * 200;
      const tw = this.tweens.addCounter({
        from: 0,
        to: 1,
        duration,
        onUpdate: (tween) => {
          if (this.isDestroyed || !heart.active) return;
          const p = tween.getValue() ?? 0;
          const easeOut = 1 - Math.pow(1 - p, 2);
          heart.setPosition(
            x + Math.sin(p * Math.PI * swayFreq) * swayAmp,
            y - easeOut * riseDist
          );
          const popScale = p < 0.22 ? import_phaser.default.Math.Linear(0.25, 1.15, p / 0.22) : import_phaser.default.Math.Linear(1.15, 0.85, (p - 0.22) / 0.78);
          heart.setScale(popScale);
          heart.setAngle(Math.sin(p * Math.PI * 2) * 10);
          heart.setAlpha(p > 0.65 ? Math.max(0, 1 - (p - 0.65) / 0.35) : 1);
        },
        onComplete: () => {
          if (heart.active) heart.destroy();
        }
      });
      this.activeTweens.push(tw);
    }
    spawnBirthSparkle(x, y, color, spread = 24) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const dist = 12 + Math.random() * spread;
      const star = this.add.star(x, y, 4, 2, 5.5, color, 1).setDepth(15).setScale(0.4);
      this.resultVfxObjects.push(star);
      const tw = this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 8,
        scale: 1.05,
        alpha: 0,
        rotation: Math.PI * 0.85,
        duration: 520,
        ease: "Quad.easeOut",
        onComplete: () => {
          if (star.active) star.destroy();
        }
      });
      this.activeTweens.push(tw);
    }
    spawnBirthPopVfx(x, y) {
      const ring = this.add.circle(x, y, 10, 16742348, 0.28).setStrokeStyle(3, 6091496, 0.98).setDepth(15);
      this.resultVfxObjects.push(ring);
      const ringTw = this.tweens.add({
        targets: ring,
        scale: 2.9,
        alpha: 0,
        duration: 440,
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (ring.active) ring.destroy();
        }
      });
      this.activeTweens.push(ringTw);
      const heartColors = [16737976, 16747220, 16769095];
      for (let i = 0; i < 3; i++) {
        this.spawnBreedingHeart(
          x + (i - 1) * 12,
          y - 10 - i % 2 * 6,
          7.5,
          heartColors[i % heartColors.length],
          34
        );
      }
      const sparkColors = [6091496, 16737976, 16769095, 16777215];
      for (let i = 0; i < 8; i++) {
        const angle = Math.PI * 2 * i / 8;
        const dist = 20 + Math.random() * 14;
        const star = this.add.star(x, y, 4, 2.2, 5.8, sparkColors[i % sparkColors.length], 1).setDepth(16);
        this.resultVfxObjects.push(star);
        const tw = this.tweens.add({
          targets: star,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          scale: 0.2,
          alpha: 0,
          rotation: Math.PI,
          duration: 460,
          ease: "Cubic.easeOut",
          onComplete: () => {
            if (star.active) star.destroy();
          }
        });
        this.activeTweens.push(tw);
      }
    }
    playBreedingAffection(room, affectionMs, playAudio) {
      const parentChars = this.puzzleState.characters.filter((c) => c.room === room && !this.deferredBirthCharIds.has(c.id)).sort((a, b) => {
        const va = this.charVisuals.get(a.id);
        const vb = this.charVisuals.get(b.id);
        return (va?.slotX ?? 0) - (vb?.slotX ?? 0);
      });
      const parentEntries = parentChars.map((ch) => ({ ch, vis: this.charVisuals.get(ch.id) })).filter((e) => Boolean(e.vis));
      const spawnAfterAffection = () => {
        if (this.isDestroyed) return;
        if (playAudio) {
          this.audio.play("birth");
        }
        const bornInRoom = this.puzzleState.characters.filter(
          (c) => c.room === room && this.deferredBirthCharIds.has(c.id)
        );
        for (const newborn of bornInRoom) {
          this.deferredBirthCharIds.delete(newborn.id);
          if (!this.charVisuals.has(newborn.id)) {
            this.createCharVisual(newborn);
          }
        }
        const roomChars = this.puzzleState.characters.filter(
          (c) => c.room === room && !this.deferredBirthCharIds.has(c.id)
        );
        const bornSet = new Set(bornInRoom.map((c) => c.id));
        roomChars.forEach((ch, idx) => {
          const vis = this.charVisuals.get(ch.id);
          if (!vis) return;
          const slot = this.computeRoomSlot(room, idx, roomChars.length);
          vis.slotX = slot.x;
          vis.slotY = slot.y;
          vis.baseScale = slot.scale;
          this.updateVisualAttachments(vis, ch, roomChars.length);
          if (bornSet.has(ch.id)) {
            vis.isAnimating = true;
            vis.container.setPosition(slot.x, slot.y).setScale(0.06).setAlpha(0);
            vis.sprite.setScale(slot.scale).setPosition(0, 0).setAngle(0);
            vis.shadow.setPosition(0, slot.scale * 108).setScale(slot.scale * 3.1, slot.scale * 2.7);
            this.showCharStatusTag(vis, "\u8A95\u751F\uFF01", 16742348);
            this.spawnBirthPopVfx(slot.x, slot.y);
            const popTw = this.tweens.add({
              targets: vis.container,
              scaleX: 1,
              scaleY: 1,
              alpha: 1,
              duration: 420,
              ease: "Back.easeOut",
              onComplete: () => {
                vis.isAnimating = false;
                if (!this.isDestroyed && vis.sprite.active) {
                  this.playJellyLandBounce(vis);
                }
              }
            });
            this.activeTweens.push(popTw);
          } else {
            vis.isAnimating = true;
            const settleTw = this.tweens.add({
              targets: vis.container,
              x: slot.x,
              y: slot.y,
              duration: 220,
              ease: "Quad.easeOut",
              onComplete: () => {
                vis.isAnimating = false;
                if (!this.isDestroyed && vis.sprite.active) {
                  vis.sprite.setScale(slot.scale).setPosition(0, 0).setAngle(0);
                  vis.shadow.setPosition(0, slot.scale * 108).setScale(slot.scale * 3.1, slot.scale * 2.7);
                }
              }
            });
            this.activeTweens.push(settleTw);
          }
        });
        this.hooks.onStateChanged(this.getVisibleStateForUI());
      };
      if (parentEntries.length < 2) {
        const fallbackTm = this.time.delayedCall(affectionMs, spawnAfterAffection);
        this.resultTimers.push(fallbackTm);
        return;
      }
      const leftVis = parentEntries[0].vis;
      const rightVis = parentEntries[1].vis;
      leftVis.isAnimating = true;
      rightVis.isAnimating = true;
      const midX = (leftVis.slotX + rightVis.slotX) / 2;
      const midY = (leftVis.slotY + rightVis.slotY) / 2;
      const snuggleHalf = Math.max(this.roomSize * 0.115, 13);
      const heartHeadY = midY - Math.max(18, leftVis.baseScale * 90);
      const loveAura = this.add.circle(midX, midY, Math.max(18, this.roomSize * 0.24), 16737976, 0.14).setDepth(7);
      this.resultVfxObjects.push(loveAura);
      const makeBlushes = (vis) => {
        const cheekX = vis.baseScale * 24;
        const cheekY = -vis.baseScale * 44;
        const bw = Math.max(4, vis.baseScale * 18);
        const bh = Math.max(2.5, vis.baseScale * 10);
        const bLeft = this.add.ellipse(-cheekX, cheekY, bw, bh, 16740264, 0.72);
        const bRight = this.add.ellipse(cheekX, cheekY, bw, bh, 16740264, 0.72);
        vis.container.add([bLeft, bRight]);
        this.resultVfxObjects.push(bLeft, bRight);
        return { bLeft, bRight, cheekY };
      };
      const leftBlush = makeBlushes(leftVis);
      const rightBlush = makeBlushes(rightVis);
      const heartWavesFired = [false, false, false, false];
      const startLeftX = leftVis.slotX;
      const startRightX = rightVis.slotX;
      const targetLeftX = midX - snuggleHalf;
      const targetRightX = midX + snuggleHalf;
      const affectionTw = this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: affectionMs,
        onUpdate: (tween) => {
          if (this.isDestroyed) return;
          const p = tween.getValue() ?? 0;
          let blendToSnuggle = 1;
          let nudgeOffset = 0;
          let tiltDeg = 0;
          let hopLeftY = 0;
          let hopRightY = 0;
          let squashL = 0;
          let squashR = 0;
          if (p < 0.28) {
            const u = p / 0.28;
            const easeU = 1 - Math.pow(1 - u, 2);
            blendToSnuggle = easeU;
            tiltDeg = 10 * easeU;
            hopLeftY = -Math.sin(Math.PI * u) * 7;
            hopRightY = -Math.sin(Math.PI * u) * 7;
            squashL = Math.sin(Math.PI * u) * -0.09;
            squashR = squashL;
          } else if (p < 0.72) {
            const u = (p - 0.28) / 0.44;
            const sway = Math.sin(u * Math.PI * 3);
            nudgeOffset = Math.max(0, sway) * 3.5;
            tiltDeg = 11 + sway * 4.5;
            hopLeftY = -Math.abs(Math.sin(u * Math.PI * 2)) * 5.5;
            hopRightY = -Math.abs(Math.cos(u * Math.PI * 2)) * 5.5;
            squashL = Math.sin(u * Math.PI * 4) * 0.08;
            squashR = -squashL;
          } else {
            const u = (p - 0.72) / 0.28;
            if (u < 0.35) {
              const k = u / 0.35;
              nudgeOffset = 3 * k;
              tiltDeg = 13 * (1 + 0.15 * k);
              squashL = 0.14 * k;
              squashR = 0.14 * k;
            } else {
              const k = (u - 0.35) / 0.65;
              nudgeOffset = 3 * (1 - k);
              tiltDeg = import_phaser.default.Math.Linear(14, 4, k);
              const jump = Math.sin(Math.PI * k);
              hopLeftY = -jump * 10;
              hopRightY = -jump * 10;
              squashL = -0.12 * jump;
              squashR = -0.12 * jump;
            }
          }
          const lx = import_phaser.default.Math.Linear(startLeftX, targetLeftX, blendToSnuggle) + nudgeOffset;
          const rx = import_phaser.default.Math.Linear(startRightX, targetRightX, blendToSnuggle) - nudgeOffset;
          if (leftVis.container.active && leftVis.sprite.active) {
            leftVis.container.setPosition(lx, leftVis.slotY);
            leftVis.sprite.setY(hopLeftY);
            leftVis.sprite.setAngle(tiltDeg);
            leftVis.sprite.setScale(leftVis.baseScale * (1 + squashL), leftVis.baseScale * (1 - squashL));
            leftBlush.bLeft.setY(leftBlush.cheekY + hopLeftY);
            leftBlush.bRight.setY(leftBlush.cheekY + hopLeftY);
          }
          if (rightVis.container.active && rightVis.sprite.active) {
            rightVis.container.setPosition(rx, rightVis.slotY);
            rightVis.sprite.setY(hopRightY);
            rightVis.sprite.setAngle(-tiltDeg);
            rightVis.sprite.setScale(rightVis.baseScale * (1 + squashR), rightVis.baseScale * (1 - squashR));
            rightBlush.bLeft.setY(rightBlush.cheekY + hopRightY);
            rightBlush.bRight.setY(rightBlush.cheekY + hopRightY);
          }
          if (loveAura.active) {
            const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 5);
            loveAura.setAlpha(0.1 + 0.14 * pulse).setScale(0.92 + 0.16 * pulse);
          }
          if (!heartWavesFired[0] && p >= 0.18) {
            heartWavesFired[0] = true;
            this.spawnBreedingHeart(midX, heartHeadY, 8.5, 16737976, 36);
            this.spawnBirthSparkle(midX - 8, heartHeadY - 4, 16769095, 16);
          }
          if (!heartWavesFired[1] && p >= 0.42) {
            heartWavesFired[1] = true;
            this.spawnBreedingHeart(midX - 9, heartHeadY - 3, 7.5, 16731533, 40);
            this.spawnBreedingHeart(midX + 10, heartHeadY + 2, 6.8, 16747220, 34);
            this.spawnBirthSparkle(midX, heartHeadY - 6, 16773370, 18);
          }
          if (!heartWavesFired[2] && p >= 0.65) {
            heartWavesFired[2] = true;
            this.spawnBreedingHeart(midX + 6, heartHeadY - 4, 8.5, 16737976, 42);
            this.spawnBirthSparkle(midX - 10, heartHeadY - 2, 16769095, 20);
            this.spawnBirthSparkle(midX + 12, heartHeadY - 8, 6091496, 18);
          }
          if (!heartWavesFired[3] && p >= 0.88) {
            heartWavesFired[3] = true;
            this.spawnBreedingHeart(midX, heartHeadY - 6, 10.5, 16731533, 46);
            this.spawnBreedingHeart(midX - 14, heartHeadY, 6.5, 16769095, 34);
            this.spawnBreedingHeart(midX + 14, heartHeadY, 6.5, 16747220, 34);
          }
        },
        onComplete: () => {
          if (loveAura.active) loveAura.destroy();
          for (const b of [leftBlush.bLeft, leftBlush.bRight, rightBlush.bLeft, rightBlush.bRight]) {
            if (b.active) b.destroy();
          }
          for (const vis of [leftVis, rightVis]) {
            vis.isAnimating = false;
            if (vis.sprite.active) {
              vis.sprite.setY(0).setAngle(0).setScale(vis.baseScale);
            }
          }
          spawnAfterAffection();
        }
      });
      this.activeTweens.push(affectionTw);
    }
    playInvasionStruggle(room, convertedSet, playAudio) {
      const occupants = this.puzzleState.characters.filter((c) => c.room === room);
      const invaders = occupants.filter((c) => c.kind === "alien" && !convertedSet.has(c.id));
      const targets = occupants.filter((c) => convertedSet.has(c.id));
      const invaderEntries = invaders.map((ch) => ({ ch, vis: this.charVisuals.get(ch.id) })).filter((e) => Boolean(e.vis));
      const targetEntries = targets.map((ch) => ({ ch, vis: this.charVisuals.get(ch.id) })).filter((e) => Boolean(e.vis));
      if (targetEntries.length === 0) return;
      for (const { vis } of targetEntries) {
        this.showCharStatusTag(vis, "\u4FB5\u7565\u4E2D", 16735400);
        vis.isAnimating = true;
      }
      for (const { vis } of invaderEntries) {
        vis.isAnimating = true;
      }
      const rb = this.roomBounds.get(room);
      const avgPos = (entries, fallbackX, fallbackY) => {
        if (entries.length === 0) return { x: fallbackX, y: fallbackY };
        let sx = 0;
        let sy = 0;
        for (const e of entries) {
          sx += e.vis.slotX;
          sy += e.vis.slotY;
        }
        return { x: sx / entries.length, y: sy / entries.length };
      };
      const invCenter = avgPos(invaderEntries, rb.cx - this.roomSize * 0.2, rb.cy + this.roomSize * 0.08);
      const tgtCenter = avgPos(targetEntries, rb.cx + this.roomSize * 0.2, rb.cy + this.roomSize * 0.08);
      const clashX = (invCenter.x + tgtCenter.x) / 2;
      const clashY = (invCenter.y + tgtCenter.y) / 2;
      const buildActorMotion = (entry, oppCenter, isInvader) => {
        const dx = oppCenter.x - entry.vis.slotX;
        const dy = oppCenter.y - entry.vis.slotY;
        const dist = Math.hypot(dx, dy);
        const ux = dist > 1 ? dx / dist : isInvader ? 1 : -1;
        const uy = dist > 1 ? dy / dist : 0;
        const lungeDist = Math.min(this.roomSize * 0.19, Math.max(12, dist * 0.48));
        const tiltSign = Math.abs(ux) > 0.2 ? Math.sign(ux) : isInvader ? 1 : -1;
        return { ...entry, ux, uy, lungeDist, tiltSign, isInvader };
      };
      const actors = [
        ...invaderEntries.map((e) => buildActorMotion(e, tgtCenter, true)),
        ...targetEntries.map((e) => buildActorMotion(e, invCenter, false))
      ];
      const struggleMs = 1350;
      let firedBeats = 0;
      const struggleTw = this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: struggleMs,
        onUpdate: (tween) => {
          if (this.isDestroyed) return;
          const p = tween.getValue() ?? 0;
          const totalBeats = 3;
          const beatFloat = Math.min(totalBeats - 1e-4, p * totalBeats);
          const beatIdx = Math.floor(beatFloat);
          const u = beatFloat - beatIdx;
          let forwardFrac = 0;
          let squash = 0;
          let tiltDeg = 0;
          let hopY = 0;
          if (u < 0.18) {
            const k = Math.sin(u / 0.18 * Math.PI * 0.5);
            forwardFrac = -0.26 * k;
            squash = 0.12 * k;
            tiltDeg = -7 * k;
          } else if (u < 0.34) {
            const k = (u - 0.18) / 0.16;
            forwardFrac = import_phaser.default.Math.Linear(-0.26, 1, k);
            squash = -0.14 * k;
            tiltDeg = 15 * k;
            hopY = -Math.sin(Math.PI * k) * 7;
          } else if (u < 0.72) {
            if (firedBeats <= beatIdx) {
              firedBeats = beatIdx + 1;
              if (playAudio) {
                this.audio.play("bonk");
              }
              this.spawnInvasionClashVfx(clashX, clashY, beatIdx);
              for (const { ch, vis } of targetEntries) {
                const deferred = this.deferredConversionVisuals.get(ch.id);
                const sheet = deferred?.wasAlerted ? "humans_alert" : "humans_pastel";
                if (vis.sprite.active) {
                  vis.sprite.setTexture(sheet, 1);
                }
              }
              for (const { vis } of invaderEntries) {
                if (vis.sprite.active) {
                  vis.sprite.setTexture("aliens", beatIdx % 2 === 0 ? 0 : 3);
                }
              }
            }
            const k = (u - 0.34) / 0.38;
            const shake = Math.sin(k * Math.PI * 5) * (1 - k * 0.4);
            forwardFrac = 0.88 - 0.32 * k + shake * 0.18;
            squash = 0.24 * Math.exp(-3 * k) * Math.cos(k * Math.PI * 2.5);
            tiltDeg = 11 * shake;
            hopY = -Math.abs(shake) * 4;
          } else {
            const k = (u - 0.72) / 0.28;
            forwardFrac = import_phaser.default.Math.Linear(0.56, 0, k);
            squash = -0.08 * Math.sin(Math.PI * k);
            tiltDeg = 0;
            hopY = -Math.sin(Math.PI * k) * 5;
          }
          for (const a of actors) {
            if (!a.vis.container.active || !a.vis.sprite.active) continue;
            const offset = forwardFrac * a.lungeDist;
            a.vis.container.setPosition(
              a.vis.slotX + a.ux * offset,
              a.vis.slotY + a.uy * offset
            );
            a.vis.sprite.setY(hopY);
            a.vis.sprite.setScale(
              a.vis.baseScale * (1 + squash),
              a.vis.baseScale * (1 - squash)
            );
            a.vis.sprite.setAngle(a.tiltSign * tiltDeg);
          }
        },
        onComplete: () => {
          if (this.isDestroyed) return;
          for (const a of actors) {
            if (!a.vis.container.active || !a.vis.sprite.active) continue;
            a.vis.container.setPosition(a.vis.slotX, a.vis.slotY);
            a.vis.sprite.setY(0).setAngle(0).setScale(a.vis.baseScale);
          }
          if (playAudio) {
            this.audio.play("invade");
          }
          for (const { ch, vis } of targetEntries) {
            if (!vis.container.active || !vis.sprite.active) continue;
            const squeezeTw = this.tweens.add({
              targets: vis.sprite,
              scaleX: vis.baseScale * 1.28,
              scaleY: vis.baseScale * 0.72,
              duration: 90,
              ease: "Quad.easeIn",
              onComplete: () => {
                if (this.isDestroyed || !vis.container.active || !vis.sprite.active) return;
                this.deferredConversionVisuals.delete(ch.id);
                const totalInRoom = this.puzzleState.characters.filter((c) => c.room === room).length;
                this.updateVisualAttachments(vis, ch, totalInRoom);
                vis.sprite.setTexture("aliens", 3);
                vis.sprite.setScale(vis.baseScale * 1.42, vis.baseScale * 0.68);
                vis.sprite.setTint(13959070).setTintMode(import_phaser.default.TintModes.FILL);
                this.spawnConversionFlash(vis.slotX, vis.slotY);
                const clearTintTm = this.time.delayedCall(115, () => {
                  if (this.isDestroyed || !vis.sprite.active) return;
                  vis.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
                });
                this.resultTimers.push(clearTintTm);
                this.playJellyLandBounce(vis, () => {
                  if (this.isDestroyed || !vis.sprite.active) return;
                  vis.sprite.setTexture("aliens", vis.variantIndex % 4);
                });
              }
            });
            this.activeTweens.push(squeezeTw);
          }
          for (const { vis } of invaderEntries) {
            if (!vis.container.active || !vis.sprite.active) continue;
            vis.sprite.setTexture("aliens", 3);
            this.playJellyLandBounce(vis, () => {
              if (this.isDestroyed || !vis.sprite.active) return;
              vis.sprite.setTexture("aliens", vis.variantIndex % 4);
            });
          }
        }
      });
      this.activeTweens.push(struggleTw);
    }
    spawnInvasionClashVfx(cx, cy, beatIdx) {
      const burst = this.add.star(cx, cy, 6, 4, 13, beatIdx % 2 === 0 ? 16769095 : 16735400, 0.95).setDepth(15);
      const burstTw = this.tweens.add({
        targets: burst,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        rotation: Math.PI * 0.6,
        duration: 240,
        ease: "Cubic.easeOut",
        onComplete: () => burst.destroy()
      });
      this.activeTweens.push(burstTw);
      const sparkColors = [16769095, 16735400, 6091496, 6094638];
      for (let i = 0; i < 7; i++) {
        const angle = Math.PI * 2 * i / 7 + Math.random() * 0.45;
        const dist = 18 + Math.random() * 18;
        const col = sparkColors[(i + beatIdx) % sparkColors.length];
        const spark = i % 2 === 0 ? this.add.star(cx, cy, 4, 2, 5.2, col, 1).setDepth(15) : this.add.circle(cx, cy, 2.8, col, 1).setDepth(15);
        const tw = this.tweens.add({
          targets: spark,
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist - 4,
          scale: 0.25,
          alpha: 0,
          rotation: Math.PI,
          duration: 290,
          ease: "Quad.easeOut",
          onComplete: () => spark.destroy()
        });
        this.activeTweens.push(tw);
      }
      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2;
        const puffDist = 8 + Math.random() * 14;
        const puff = this.add.circle(cx + (Math.random() - 0.5) * 10, cy + 4, 5 + Math.random() * 3, 15259135, 0.65).setDepth(14);
        const tw = this.tweens.add({
          targets: puff,
          x: cx + Math.cos(angle) * puffDist,
          y: cy + Math.sin(angle) * puffDist - 6,
          scale: 1.75,
          alpha: 0,
          duration: 340,
          ease: "Quad.easeOut",
          onComplete: () => puff.destroy()
        });
        this.activeTweens.push(tw);
      }
    }
    spawnConversionFlash(x, y) {
      const ring = this.add.circle(x, y, 10, 6094638, 0.35).setStrokeStyle(3, 13959070, 0.98).setDepth(15);
      const ringTw = this.tweens.add({
        targets: ring,
        scale: 3.1,
        alpha: 0,
        duration: 420,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      this.activeTweens.push(ringTw);
      for (let i = 0; i < 10; i++) {
        const angle = Math.PI * 2 * i / 10;
        const dist = 24 + Math.random() * 18;
        const col = i % 2 === 0 ? 6094638 : 16769095;
        const star = this.add.star(x, y, 4, 2.5, 6.2, col, 1).setDepth(16);
        const tw = this.tweens.add({
          targets: star,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          scale: 0.2,
          alpha: 0,
          rotation: Math.PI,
          duration: 480,
          ease: "Cubic.easeOut",
          onComplete: () => star.destroy()
        });
        this.activeTweens.push(tw);
      }
    }
    showRoomStatusTag(room, label, borderCol, textCol) {
      const rb = this.roomBounds.get(room);
      if (!rb) return;
      const prev = this.roomStatusTags.get(room);
      if (prev) prev.destroy();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bg = this.add.graphics();
      bg.fillStyle(1314360, 0.96);
      bg.fillRoundedRect(-38, -12, 76, 24, 11);
      bg.lineStyle(2, borderCol, 1);
      bg.strokeRoundedRect(-38, -12, 76, 24, 11);
      const hexColor = "#" + textCol.toString(16).padStart(6, "0");
      const txt = this.add.text(0, 0, label, {
        fontFamily: FONT_STACK,
        fontSize: "13px",
        fontStyle: "bold",
        color: hexColor
      }).setOrigin(0.5, 0.5).setResolution(dpr);
      const tagScale = import_phaser.default.Math.Clamp(this.roomSize / 128, 0.72, 1);
      const tag = this.add.container(rb.cx, rb.top + Math.max(12, this.roomSize * 0.12), [bg, txt]).setScale(tagScale).setDepth(16);
      this.roomStatusTags.set(room, tag);
    }
    showCharStatusTag(vis, label, color) {
      const bg = vis.statusTag.getData("bg");
      bg.clear();
      bg.fillStyle(1248822, 0.96);
      bg.fillRoundedRect(-30, -10, 60, 20, 9);
      bg.lineStyle(1.8, color, 1);
      bg.strokeRoundedRect(-30, -10, 60, 20, 9);
      vis.statusText.setText(label);
      vis.statusText.setColor("#" + color.toString(16).padStart(6, "0"));
      vis.statusTag.setVisible(true);
    }
    startVictoryCelebration() {
      this.victoryFireworks?.start();
    }
    update(time, delta = 16.6667) {
      this.victoryFireworks?.update(delta);
      for (const s of this.starDots) {
        const wave = 0.5 + 0.5 * Math.sin(time * 22e-4 * s.speed + s.phase);
        s.obj.setAlpha(s.baseAlpha + 0.45 * wave);
        if (s.twinkleScale) {
          s.obj.setScale(0.75 + 0.4 * wave);
        }
      }
      if (this.trapGraphics) {
        const tg = this.trapGraphics;
        tg.clear();
        const visibleTraps = this.getVisibleTraps();
        if (visibleTraps.size > 0) {
          const pulse = 0.5 + 0.5 * Math.sin(time * 65e-4);
          const baseR = Math.max(12, Math.min(this.roadGap * 0.36, this.roomSize * 0.11));
          for (const key of visibleTraps) {
            const rb = this.roadBounds.get(key);
            if (!rb) continue;
            const isBlocked = this.puzzleState.blockedRoads.has(key);
            const ringR = (isBlocked ? baseR * 1.25 : baseR) + pulse * 4;
            tg.lineStyle(1.8, 16769095, 0.28 + pulse * 0.34);
            tg.strokeCircle(rb.cx, rb.cy, ringR);
          }
        }
      }
      if (this.tutorialGraphics) {
        const tutG = this.tutorialGraphics;
        tutG.clear();
        const tut = this.puzzleState?.tutorial;
        if (this.puzzleState?.mode === "tutorial" && this.puzzleState.phase === "thinking" && tut && !tut.stepCompleted) {
          const pulse = 0.5 + 0.5 * Math.sin(time * 75e-4);
          if (tut.highlightRoad) {
            const rb = this.roadBounds.get(tut.highlightRoad);
            if (rb) {
              const r = Math.max(18, Math.min(this.roadGap * 0.48, this.roomSize * 0.16)) + pulse * 6;
              tutG.lineStyle(3.2, 16769095, 0.55 + pulse * 0.45);
              tutG.strokeCircle(rb.cx, rb.cy, r);
              tutG.lineStyle(1.8, 16735400, 0.35 + pulse * 0.4);
              tutG.strokeCircle(rb.cx, rb.cy, r + 5);
            }
          }
          if (tut.highlightRoom) {
            const rb = this.roomBounds.get(tut.highlightRoom);
            if (rb) {
              const pad = 5 + pulse * 5;
              tutG.lineStyle(3.2, 6094638, 0.5 + pulse * 0.5);
              tutG.strokeRoundedRect(
                rb.left - pad,
                rb.top - pad,
                rb.size + pad * 2,
                rb.size + pad * 2,
                22
              );
            }
          }
        }
      }
      if (this.puzzleState.phase === "thinking") {
        for (const vis of this.charVisuals.values()) {
          if (this.draggingAlienId === vis.id || vis.isAnimating) continue;
          const breath = Math.sin(time * 44e-4 + vis.bobPhase);
          const sx = vis.baseScale * (1 + breath * 0.042);
          const sy = vis.baseScale * (1 - breath * 0.042);
          vis.sprite.setScale(sx, sy);
          vis.sprite.setY(-Math.abs(breath) * 2.8);
          vis.sprite.setAngle(Math.sin(time * 26e-4 + vis.bobPhase) * 2.4);
        }
      } else {
        for (const vis of this.charVisuals.values()) {
          if (vis.isAnimating) continue;
          vis.sprite.setY(0);
          vis.sprite.setAngle(0);
        }
      }
    }
  };

  // src/ui.ts
  var GameUI = class {
    hudModePill = document.getElementById("hud-mode-pill");
    hudMode = document.getElementById("hud-mode");
    hudStatsGroup = document.getElementById("hud-stats-group");
    hudTurnPill = document.getElementById("hud-turn-pill");
    hudTurn = document.getElementById("hud-turn");
    hudOpsPill = document.getElementById("hud-ops-pill");
    hudOps = document.getElementById("hud-ops");
    hudOpsMax = document.getElementById("hud-ops-max");
    hudPhasePill = document.getElementById("hud-phase-pill");
    hudPhase = document.getElementById("hud-phase");
    hudCountPill = document.getElementById("hud-count-pill");
    hudHumans = document.getElementById("hud-humans");
    hudAliens = document.getElementById("hud-aliens");
    hudHint = document.getElementById("hud-hint");
    tutorialPanel = document.getElementById("tutorial-panel");
    tutorialSteps = document.getElementById("tutorial-steps");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialText = document.getElementById("tutorial-text");
    btnTutorialNext = document.getElementById("btn-tutorial-next");
    goalBanner = document.getElementById("goal-banner");
    goalBannerMode = document.getElementById("goal-banner-mode");
    goalBannerText = document.getElementById("goal-banner-text");
    btnStartMove = document.getElementById("btn-start-move");
    btnRules = document.getElementById("btn-rules");
    btnRulesClose = document.getElementById("btn-rules-close");
    btnMute = document.getElementById("btn-mute");
    btnTitleMute = document.getElementById("btn-title-mute");
    btnRestart = document.getElementById("btn-restart");
    btnTitle = document.getElementById("btn-title");
    btnModeInvasion = document.getElementById("btn-mode-invasion");
    btnModeSurvival = document.getElementById("btn-mode-survival");
    btnModeTutorial = document.getElementById("btn-mode-tutorial");
    btnVictoryRetry = document.getElementById("btn-victory-retry");
    btnVictoryTitle = document.getElementById("btn-victory-title");
    btnGameoverRetry = document.getElementById("btn-gameover-retry");
    btnGameoverTitle = document.getElementById("btn-gameover-title");
    btnTutInvasion = document.getElementById("btn-tut-invasion");
    btnTutSurvival = document.getElementById("btn-tut-survival");
    btnTutTitle = document.getElementById("btn-tut-title");
    rulesTitle = document.getElementById("rules-title");
    rulesContentInvasion = document.getElementById("rules-content-invasion");
    rulesContentSurvival = document.getElementById("rules-content-survival");
    victoryTitle = document.getElementById("victory-title");
    victorySub = document.getElementById("victory-sub");
    gameoverSub = document.getElementById("gameover-sub");
    gameoverDesc = document.getElementById("gameover-desc");
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    rulesOverlay = document.getElementById("rules-overlay");
    victoryOverlay = document.getElementById("victory-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    tutorialCompleteOverlay = document.getElementById("tutorial-complete-overlay");
    toastEl = document.getElementById("toast");
    toastTimer = null;
    bannerTimer = null;
    rulesOpen = false;
    tutorialCompleteOpen = false;
    callbacks;
    constructor(callbacks, initialMuted = false) {
      this.callbacks = callbacks;
      this.updateMuteButton(initialMuted);
      this.btnModeInvasion.addEventListener("click", () => {
        this.setTutorialCompleteOpen(false);
        this.callbacks.onSelectMode("invasion");
      });
      this.btnModeSurvival.addEventListener("click", () => {
        this.setTutorialCompleteOpen(false);
        this.callbacks.onSelectMode("survival");
      });
      this.btnModeTutorial.addEventListener("click", () => {
        this.setTutorialCompleteOpen(false);
        this.callbacks.onSelectMode("tutorial");
      });
      this.btnTutInvasion.addEventListener("click", () => {
        this.setTutorialCompleteOpen(false);
        this.callbacks.onSelectMode("invasion");
      });
      this.btnTutSurvival.addEventListener("click", () => {
        this.setTutorialCompleteOpen(false);
        this.callbacks.onSelectMode("survival");
      });
      this.btnTutTitle.addEventListener("click", () => {
        this.setTutorialCompleteOpen(false);
        this.callbacks.onReturnToTitle();
      });
      this.btnTitle.addEventListener("click", () => {
        if (this.rulesOpen) this.setRulesOpen(false);
        this.setTutorialCompleteOpen(false);
        this.hideModeBanner();
        this.callbacks.onReturnToTitle();
      });
      this.btnStartMove.addEventListener("click", () => {
        if (this.rulesOpen) return;
        this.hideModeBanner();
        this.callbacks.onStartMove();
      });
      this.btnTutorialNext.addEventListener("click", () => {
        if (this.btnTutorialNext.dataset.complete === "true") {
          this.setTutorialCompleteOpen(true);
        } else {
          this.callbacks.onTutorialNext();
        }
      });
      this.btnRestart.addEventListener("click", () => {
        if (this.rulesOpen) this.setRulesOpen(false);
        this.setTutorialCompleteOpen(false);
        this.callbacks.onRestart();
      });
      this.btnVictoryRetry.addEventListener("click", () => {
        this.callbacks.onRestart();
      });
      this.btnVictoryTitle.addEventListener("click", () => {
        this.callbacks.onReturnToTitle();
      });
      this.btnGameoverRetry.addEventListener("click", () => {
        this.callbacks.onRestart();
      });
      this.btnGameoverTitle.addEventListener("click", () => {
        this.callbacks.onReturnToTitle();
      });
      this.btnRules.addEventListener("click", () => {
        this.setRulesOpen(true);
      });
      this.btnRulesClose.addEventListener("click", () => {
        this.setRulesOpen(false);
      });
      this.rulesOverlay.addEventListener("click", (e) => {
        if (e.target === this.rulesOverlay) {
          this.setRulesOpen(false);
        }
      });
      this.goalBanner.addEventListener("click", () => {
        this.hideModeBanner();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.updateMuteButton(muted);
      });
      this.btnTitleMute?.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.updateMuteButton(muted);
      });
    }
    isRulesOpen() {
      return this.rulesOpen;
    }
    setRulesOpen(open) {
      this.rulesOpen = open;
      this.rulesOverlay.classList.toggle("open", open);
      this.callbacks.onRulesOpenChange(open);
    }
    setTutorialCompleteOpen(open) {
      this.tutorialCompleteOpen = open;
      this.tutorialCompleteOverlay.classList.toggle("open", open);
    }
    updateMuteButton(muted) {
      const icon = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.textContent = icon;
      if (this.btnTitleMute) {
        this.btnTitleMute.textContent = icon;
      }
    }
    showModeBanner(mode) {
      const isSurvival = mode === "survival";
      this.goalBanner.classList.remove("banner-invasion", "banner-survival");
      this.goalBanner.classList.add(isSurvival ? "banner-survival" : "banner-invasion");
      this.goalBannerMode.textContent = isSurvival ? "\u751F\u5B58\u6226\u7565" : "\u4FB5\u7565\u6226\u7565";
      this.goalBannerText.textContent = isSurvival ? "\uFF13\u30BF\u30FC\u30F3\u4EE5\u5185\u306B\u5B87\u5B99\u4EBA\u3092\u4E0A\u56DE\u308C\uFF01" : "\uFF14\u30BF\u30FC\u30F3\u4EE5\u5185\u306B\u4EBA\u9593\u3092\u6EC5\u307C\u305B\uFF01";
      this.goalBanner.classList.add("visible");
      if (this.bannerTimer !== null) {
        window.clearTimeout(this.bannerTimer);
      }
      this.bannerTimer = window.setTimeout(() => {
        this.hideModeBanner();
      }, 2200);
    }
    hideModeBanner() {
      this.goalBanner.classList.remove("visible");
      if (this.bannerTimer !== null) {
        window.clearTimeout(this.bannerTimer);
        this.bannerTimer = null;
      }
    }
    showToast(message, durationMs = 1800) {
      this.toastEl.textContent = message;
      this.toastEl.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    sync(state) {
      const isTutorial = state.mode === "tutorial";
      const isSurvival = state.mode === "survival";
      const humansCount = state.characters.filter((c) => c.kind === "human").length;
      const aliensCount = state.characters.filter((c) => c.kind === "alien").length;
      if (state.screen === "title") {
        this.hideModeBanner();
        this.setTutorialCompleteOpen(false);
      }
      this.hudMode.textContent = isTutorial ? "\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB" : isSurvival ? "\u751F\u5B58\u6226\u7565" : "\u4FB5\u7565\u6226\u7565";
      this.hudModePill.classList.remove("mode-invasion", "mode-survival", "mode-tutorial");
      this.hudModePill.classList.add(`mode-${state.mode}`);
      if (this.hudStatsGroup) {
        this.hudStatsGroup.style.display = isTutorial ? "none" : "flex";
      }
      this.hudTurnPill.style.display = isTutorial ? "none" : "flex";
      this.hudOpsPill.style.display = isTutorial ? "none" : "flex";
      this.hudPhasePill.style.display = isTutorial ? "none" : "flex";
      this.hudCountPill.style.display = isTutorial ? "none" : "flex";
      this.btnRules.style.display = isTutorial ? "none" : "inline-flex";
      this.hudTurn.textContent = `TURN ${state.turn} / ${state.maxTurns}`;
      this.hudOps.textContent = String(state.operationsUsed);
      this.hudOpsMax.textContent = String(state.maxOperations);
      this.hudHumans.textContent = `\u4EBA\u9593 ${humansCount}`;
      this.hudAliens.textContent = `\u5B87\u5B99\u4EBA ${aliensCount}`;
      const phaseText = {
        thinking: "\u601D\u8003",
        moving: "\u79FB\u52D5",
        result: "\u7D50\u679C"
      };
      this.hudPhase.textContent = phaseText[state.phase];
      this.hudPhasePill.classList.remove("phase-thinking", "phase-moving", "phase-result");
      this.hudPhasePill.classList.add(`phase-${state.phase}`);
      const tut = state.tutorial;
      if (isTutorial && tut && state.screen === "playing") {
        this.tutorialPanel.classList.add("visible");
        this.tutorialTitle.textContent = `STEP ${tut.stepIndex + 1} / ${tut.totalSteps}\u3000${tut.title}`;
        this.tutorialText.textContent = tut.instruction;
        this.renderTutorialDots(tut.stepIndex, tut.totalSteps, tut.stepCompleted);
        this.btnTutorialNext.style.display = tut.stepCompleted ? "inline-flex" : "none";
        this.btnTutorialNext.dataset.complete = tut.allCompleted ? "true" : "false";
        this.btnTutorialNext.textContent = tut.allCompleted ? "\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u5B8C\u4E86\uFF01" : "\u6B21\u3078 \u2192";
        this.btnStartMove.style.display = tut.stepCompleted ? "none" : "inline-flex";
        this.btnStartMove.disabled = state.phase !== "thinking" || !tut.canStartMove || this.rulesOpen;
        this.hudHint.style.display = "none";
      } else {
        this.tutorialPanel.classList.remove("visible");
        this.btnTutorialNext.style.display = "none";
        this.btnStartMove.style.display = "inline-flex";
        const canStartMove = state.screen === "playing" && state.phase === "thinking" && !this.rulesOpen;
        this.btnStartMove.disabled = !canStartMove;
        if (state.phase === "thinking") {
          this.hudHint.style.display = "";
          this.hudHint.textContent = isSurvival ? "\u9053\u30AF\u30EA\u30C3\u30AF\uFF1A\u5C01\u9396\uFF08\u4EBA\u9593\u306E\u307F\u901A\u884C\u4E0D\u53EF\uFF09" : "\u9053\u30AF\u30EA\u30C3\u30AF\uFF1A\u5C01\u9396 \uFF0F \u5B87\u5B99\u4EBA\u30C9\u30E9\u30C3\u30B0\uFF1A\u79FB\u52D5\u5909\u66F4";
        } else {
          this.hudHint.style.display = "none";
        }
      }
      this.rulesTitle.textContent = isSurvival ? "\u30EB\u30FC\u30EB \u2014 \u751F\u5B58\u6226\u7565" : "\u30EB\u30FC\u30EB \u2014 \u4FB5\u7565\u6226\u7565";
      this.rulesContentInvasion.style.display = isSurvival ? "none" : "block";
      this.rulesContentSurvival.style.display = isSurvival ? "block" : "none";
      if (isSurvival) {
        this.victoryTitle.textContent = "\u2606\u751F\u5B58\u6210\u529F\u2606";
        this.victorySub.textContent = aliensCount === 0 ? "\u5B87\u5B99\u4EBA\u3092\u5168\u6EC5\u3055\u305B\u305F\uFF01" : "\u4EBA\u9593\u304C\u5B87\u5B99\u4EBA\u3092\u4E0A\u56DE\u3063\u305F\uFF01";
        if (humansCount === 0) {
          this.gameoverSub.textContent = "\u4EBA\u985E\u6EC5\u4EA1\u2026";
          this.gameoverDesc.textContent = "\u3059\u3079\u3066\u306E\u4EBA\u9593\u304C\u4FB5\u7565\u3055\u308C\u307E\u3057\u305F";
        } else {
          this.gameoverSub.textContent = "\u751F\u5B58\u5931\u6557\u2026";
          this.gameoverDesc.textContent = `\u4EBA\u9593 ${humansCount}\u4EBA vs \u5B87\u5B99\u4EBA ${aliensCount}\u4EBA`;
        }
      } else {
        this.victoryTitle.textContent = "\u2606\u4FB5\u7565\u5B8C\u4E86\u2606";
        this.victorySub.textContent = "\u3059\u3079\u3066\u306E\u4EBA\u9593\u3092\u5909\u63DB\u3057\u305F\uFF01";
        this.gameoverSub.textContent = "\u4FB5\u7565\u5931\u6557\u2026";
        this.gameoverDesc.textContent = `${state.maxTurns}\u30BF\u30FC\u30F3\u4EE5\u5185\u306B\u6EC5\u307C\u305B\u307E\u305B\u3093\u3067\u3057\u305F`;
      }
      this.uiLayer.style.display = state.screen === "title" ? "none" : "flex";
      this.titleOverlay.classList.toggle("open", state.screen === "title");
      this.syncEndOverlay(state.screen === "gameover" ? state.outcome : "none");
      if (!isTutorial && this.tutorialCompleteOpen) {
        this.setTutorialCompleteOpen(false);
      }
    }
    renderTutorialDots(stepIndex, totalSteps, stepCompleted) {
      let html = "";
      for (let i = 0; i < totalSteps; i++) {
        const done = i < stepIndex || i === stepIndex && stepCompleted;
        const active = i === stepIndex && !stepCompleted;
        const cls = done ? "tut-dot done" : active ? "tut-dot active" : "tut-dot";
        html += `<span class="${cls}">${i + 1}</span>`;
      }
      this.tutorialSteps.innerHTML = html;
    }
    syncEndOverlay(outcome) {
      this.victoryOverlay.classList.toggle("open", outcome === "victory");
      this.gameoverOverlay.classList.toggle("open", outcome === "defeat");
    }
  };

  // src/main.ts
  async function bootstrap() {
    let sceneRef = null;
    let uiRef = null;
    let audioRef = null;
    let savedStatsRef = null;
    let earlySelectedMode = null;
    const ui = new GameUI(
      {
        onSelectMode: (mode) => {
          if (sceneRef) {
            sceneRef.startFromTitle(mode);
          } else {
            earlySelectedMode = mode;
          }
        },
        onReturnToTitle: () => {
          sceneRef?.returnToTitle();
        },
        onStartMove: () => {
          sceneRef?.triggerMovementPhase();
        },
        onRestart: () => {
          sceneRef?.restartGame();
        },
        onTutorialNext: () => {
          sceneRef?.advanceTutorialStep();
        },
        onToggleMute: () => {
          if (!audioRef) return false;
          const muted = audioRef.toggleMute();
          if (savedStatsRef) {
            savedStatsRef.muted = muted;
            void saveStats(savedStatsRef);
          }
          return muted;
        },
        onRulesOpenChange: (open) => {
          if (open) {
            sceneRef?.clearHoverTooltips();
          }
          if (sceneRef?.puzzleState) {
            ui.sync(sceneRef.puzzleState);
          }
        }
      },
      false
    );
    uiRef = ui;
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    }
    const savedStats = await loadSavedStats();
    savedStatsRef = savedStats;
    const audio = new AudioManager(savedStats.muted);
    audioRef = audio;
    ui.updateMuteButton(savedStats.muted);
    audio.startTitleBgm();
    const boardScene = new BoardScene();
    sceneRef = boardScene;
    if (earlySelectedMode) {
      boardScene.startFromTitle(earlySelectedMode);
      earlySelectedMode = null;
    }
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0a0b1e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.CENTER_BOTH
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      }
    });
    game.scene.add("BoardScene", boardScene, true, {
      audio,
      hooks: {
        onStateChanged: (state) => {
          uiRef?.sync(state);
          updateWindowGameHandle(state);
        },
        onToast: (msg) => {
          uiRef?.showToast(msg);
        },
        onVictoryCleared: (turn) => {
          savedStats.clears += 1;
          savedStats.bestTurn = savedStats.bestTurn === null ? turn : Math.min(savedStats.bestTurn, turn);
          void saveStats(savedStats);
        },
        onModeBanner: (mode) => {
          uiRef?.showModeBanner(mode);
        },
        isRulesOpen: () => uiRef?.isRulesOpen() ?? false
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && ui.isRulesOpen()) {
        ui.setRulesOpen(false);
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && sceneRef && sceneRef.puzzleState.screen === "title") {
        e.preventDefault();
        sceneRef.startFromTitle("invasion");
        return;
      }
      if (e.key === "r" || e.key === "R") {
        if (ui.isRulesOpen()) {
          ui.setRulesOpen(false);
        }
        if (sceneRef && sceneRef.puzzleState.screen !== "title") {
          sceneRef.restartGame();
        }
      }
    });
    const gameHandle = {
      state: {
        mode: "invasion",
        screen: "title",
        outcome: "none",
        turn: 1,
        phase: "thinking",
        operationsUsed: 0,
        humansRemaining: 8,
        aliensRemaining: 1,
        score: 1,
        lives: 4,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        let t = performance.now();
        for (let i = 0; i < steps; i++) {
          t += 16.6667;
          game.step(t, 16.6667);
        }
      },
      pause() {
        game.scene.pause("BoardScene");
      },
      resume() {
        game.scene.resume("BoardScene");
      },
      _scene: boardScene
    };
    function updateWindowGameHandle(state) {
      const humansRemaining = state.characters.filter((c) => c.kind === "human").length;
      const aliensRemaining = state.characters.filter((c) => c.kind === "alien").length;
      const primaryUnit = state.mode === "survival" ? state.characters.find((c) => c.kind === "human") : state.characters.find((c) => c.kind === "alien");
      gameHandle.state.mode = state.mode;
      gameHandle.state.screen = state.screen;
      gameHandle.state.outcome = state.outcome;
      gameHandle.state.turn = state.turn;
      gameHandle.state.maxTurns = state.maxTurns;
      gameHandle.state.phase = state.phase;
      gameHandle.state.operationsUsed = state.operationsUsed;
      gameHandle.state.maxOperations = state.maxOperations;
      gameHandle.state.humansRemaining = humansRemaining;
      gameHandle.state.aliensRemaining = aliensRemaining;
      gameHandle.state.score = state.mode === "survival" ? humansRemaining : 9 - humansRemaining;
      gameHandle.state.lives = state.maxTurns - state.turn + 1;
      gameHandle.state.player = {
        x: primaryUnit ? primaryUnit.room : 0,
        y: state.turn
      };
    }
    window.game = gameHandle;
  }
  void bootstrap();
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWE0aVpMbi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lLnRzIiwgIi4uL3NyYy9maXJld29ya3MudHMiLCAiLi4vc3JjL3B1enpsZS50cyIsICIuLi9zcmMvdHV0b3JpYWwudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTYXZlZFN0YXRzLCBzYXZlU3RhdHMsIFNhdmVkU3RhdHMgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IEJvYXJkU2NlbmUgfSBmcm9tICcuL3NjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIEdhbWVNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBsZXQgc2NlbmVSZWY6IEJvYXJkU2NlbmUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHVpUmVmOiBHYW1lVUkgfCBudWxsID0gbnVsbDtcbiAgbGV0IGF1ZGlvUmVmOiBBdWRpb01hbmFnZXIgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNhdmVkU3RhdHNSZWY6IFNhdmVkU3RhdHMgfCBudWxsID0gbnVsbDtcbiAgbGV0IGVhcmx5U2VsZWN0ZWRNb2RlOiBHYW1lTW9kZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IHVpID0gbmV3IEdhbWVVSShcbiAgICB7XG4gICAgICBvblNlbGVjdE1vZGU6IChtb2RlKSA9PiB7XG4gICAgICAgIGlmIChzY2VuZVJlZikge1xuICAgICAgICAgIHNjZW5lUmVmLnN0YXJ0RnJvbVRpdGxlKG1vZGUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGVhcmx5U2VsZWN0ZWRNb2RlID0gbW9kZTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uUmV0dXJuVG9UaXRsZTogKCkgPT4ge1xuICAgICAgICBzY2VuZVJlZj8ucmV0dXJuVG9UaXRsZSgpO1xuICAgICAgfSxcbiAgICAgIG9uU3RhcnRNb3ZlOiAoKSA9PiB7XG4gICAgICAgIHNjZW5lUmVmPy50cmlnZ2VyTW92ZW1lbnRQaGFzZSgpO1xuICAgICAgfSxcbiAgICAgIG9uUmVzdGFydDogKCkgPT4ge1xuICAgICAgICBzY2VuZVJlZj8ucmVzdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBvblR1dG9yaWFsTmV4dDogKCkgPT4ge1xuICAgICAgICBzY2VuZVJlZj8uYWR2YW5jZVR1dG9yaWFsU3RlcCgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAoIWF1ZGlvUmVmKSByZXR1cm4gZmFsc2U7XG4gICAgICAgIGNvbnN0IG11dGVkID0gYXVkaW9SZWYudG9nZ2xlTXV0ZSgpO1xuICAgICAgICBpZiAoc2F2ZWRTdGF0c1JlZikge1xuICAgICAgICAgIHNhdmVkU3RhdHNSZWYubXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgICB2b2lkIHNhdmVTdGF0cyhzYXZlZFN0YXRzUmVmKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgICB9LFxuICAgICAgb25SdWxlc09wZW5DaGFuZ2U6IChvcGVuKSA9PiB7XG4gICAgICAgIGlmIChvcGVuKSB7XG4gICAgICAgICAgc2NlbmVSZWY/LmNsZWFySG92ZXJUb29sdGlwcygpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChzY2VuZVJlZj8ucHV6emxlU3RhdGUpIHtcbiAgICAgICAgICB1aS5zeW5jKHNjZW5lUmVmLnB1enpsZVN0YXRlKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIGZhbHNlLFxuICApO1xuICB1aVJlZiA9IHVpO1xuXG4gIC8vIFdhaXQgYnJpZWZseSBmb3IgQGZvbnQtZmFjZSBmb250cyBzbyBQaGFzZXIgQ2FudmFzL1dlYkdMIHRleHQgcmVuZGVycyBjbGVhbmx5XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA0MDApKSxcbiAgICBdKTtcbiAgfVxuXG4gIGNvbnN0IHNhdmVkU3RhdHM6IFNhdmVkU3RhdHMgPSBhd2FpdCBsb2FkU2F2ZWRTdGF0cygpO1xuICBzYXZlZFN0YXRzUmVmID0gc2F2ZWRTdGF0cztcbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKHNhdmVkU3RhdHMubXV0ZWQpO1xuICBhdWRpb1JlZiA9IGF1ZGlvO1xuICB1aS51cGRhdGVNdXRlQnV0dG9uKHNhdmVkU3RhdHMubXV0ZWQpO1xuICBhdWRpby5zdGFydFRpdGxlQmdtKCk7XG5cbiAgY29uc3QgYm9hcmRTY2VuZSA9IG5ldyBCb2FyZFNjZW5lKCk7XG4gIHNjZW5lUmVmID0gYm9hcmRTY2VuZTtcbiAgaWYgKGVhcmx5U2VsZWN0ZWRNb2RlKSB7XG4gICAgYm9hcmRTY2VuZS5zdGFydEZyb21UaXRsZShlYXJseVNlbGVjdGVkTW9kZSk7XG4gICAgZWFybHlTZWxlY3RlZE1vZGUgPSBudWxsO1xuICB9XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGEwYjFlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5DRU5URVJfQk9USCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gIH0pO1xuXG4gIGdhbWUuc2NlbmUuYWRkKCdCb2FyZFNjZW5lJywgYm9hcmRTY2VuZSwgdHJ1ZSwge1xuICAgIGF1ZGlvLFxuICAgIGhvb2tzOiB7XG4gICAgICBvblN0YXRlQ2hhbmdlZDogKHN0YXRlKSA9PiB7XG4gICAgICAgIHVpUmVmPy5zeW5jKHN0YXRlKTtcbiAgICAgICAgdXBkYXRlV2luZG93R2FtZUhhbmRsZShzdGF0ZSk7XG4gICAgICB9LFxuICAgICAgb25Ub2FzdDogKG1zZykgPT4ge1xuICAgICAgICB1aVJlZj8uc2hvd1RvYXN0KG1zZyk7XG4gICAgICB9LFxuICAgICAgb25WaWN0b3J5Q2xlYXJlZDogKHR1cm4pID0+IHtcbiAgICAgICAgc2F2ZWRTdGF0cy5jbGVhcnMgKz0gMTtcbiAgICAgICAgc2F2ZWRTdGF0cy5iZXN0VHVybiA9XG4gICAgICAgICAgc2F2ZWRTdGF0cy5iZXN0VHVybiA9PT0gbnVsbCA/IHR1cm4gOiBNYXRoLm1pbihzYXZlZFN0YXRzLmJlc3RUdXJuLCB0dXJuKTtcbiAgICAgICAgdm9pZCBzYXZlU3RhdHMoc2F2ZWRTdGF0cyk7XG4gICAgICB9LFxuICAgICAgb25Nb2RlQmFubmVyOiAobW9kZSkgPT4ge1xuICAgICAgICB1aVJlZj8uc2hvd01vZGVCYW5uZXIobW9kZSk7XG4gICAgICB9LFxuICAgICAgaXNSdWxlc09wZW46ICgpID0+IHVpUmVmPy5pc1J1bGVzT3BlbigpID8/IGZhbHNlLFxuICAgIH0sXG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0czogUiB0byByZXN0YXJ0IGFueXRpbWUgKGV4Y2VwdCB3aGlsZSBydWxlcyBtb2RhbCBibG9ja3MsIG9yIGFsbG93IEVzY2FwZSB0byBjbG9zZSBydWxlcylcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgdWkuaXNSdWxlc09wZW4oKSkge1xuICAgICAgdWkuc2V0UnVsZXNPcGVuKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiBzY2VuZVJlZiAmJiBzY2VuZVJlZi5wdXp6bGVTdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNjZW5lUmVmLnN0YXJ0RnJvbVRpdGxlKCdpbnZhc2lvbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICBpZiAodWkuaXNSdWxlc09wZW4oKSkge1xuICAgICAgICB1aS5zZXRSdWxlc09wZW4oZmFsc2UpO1xuICAgICAgfVxuICAgICAgaWYgKHNjZW5lUmVmICYmIHNjZW5lUmVmLnB1enpsZVN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgICBzY2VuZVJlZi5yZXN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBkZWJ1Zy9zdGF0ZSBoYW5kbGVcbiAgY29uc3QgZ2FtZUhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgbW9kZTogJ2ludmFzaW9uJyxcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIG91dGNvbWU6ICdub25lJyxcbiAgICAgIHR1cm46IDEsXG4gICAgICBwaGFzZTogJ3RoaW5raW5nJyxcbiAgICAgIG9wZXJhdGlvbnNVc2VkOiAwLFxuICAgICAgaHVtYW5zUmVtYWluaW5nOiA4LFxuICAgICAgYWxpZW5zUmVtYWluaW5nOiAxLFxuICAgICAgc2NvcmU6IDEsXG4gICAgICBsaXZlczogNCxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBsZXQgdCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHQgKz0gMTYuNjY2NztcbiAgICAgICAgZ2FtZS5zdGVwKHQsIDE2LjY2NjcpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdCb2FyZFNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnQm9hcmRTY2VuZScpO1xuICAgIH0sXG4gICAgX3NjZW5lOiBib2FyZFNjZW5lLFxuICB9O1xuXG4gIGZ1bmN0aW9uIHVwZGF0ZVdpbmRvd0dhbWVIYW5kbGUoc3RhdGU6IEJvYXJkU2NlbmVbJ3B1enpsZVN0YXRlJ10pOiB2b2lkIHtcbiAgICBjb25zdCBodW1hbnNSZW1haW5pbmcgPSBzdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gYy5raW5kID09PSAnaHVtYW4nKS5sZW5ndGg7XG4gICAgY29uc3QgYWxpZW5zUmVtYWluaW5nID0gc3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ2FsaWVuJykubGVuZ3RoO1xuICAgIGNvbnN0IHByaW1hcnlVbml0ID1cbiAgICAgIHN0YXRlLm1vZGUgPT09ICdzdXJ2aXZhbCdcbiAgICAgICAgPyBzdGF0ZS5jaGFyYWN0ZXJzLmZpbmQoKGMpID0+IGMua2luZCA9PT0gJ2h1bWFuJylcbiAgICAgICAgOiBzdGF0ZS5jaGFyYWN0ZXJzLmZpbmQoKGMpID0+IGMua2luZCA9PT0gJ2FsaWVuJyk7XG5cbiAgICBnYW1lSGFuZGxlLnN0YXRlLm1vZGUgPSBzdGF0ZS5tb2RlO1xuICAgIGdhbWVIYW5kbGUuc3RhdGUuc2NyZWVuID0gc3RhdGUuc2NyZWVuO1xuICAgIGdhbWVIYW5kbGUuc3RhdGUub3V0Y29tZSA9IHN0YXRlLm91dGNvbWU7XG4gICAgZ2FtZUhhbmRsZS5zdGF0ZS50dXJuID0gc3RhdGUudHVybjtcbiAgICBnYW1lSGFuZGxlLnN0YXRlLm1heFR1cm5zID0gc3RhdGUubWF4VHVybnM7XG4gICAgZ2FtZUhhbmRsZS5zdGF0ZS5waGFzZSA9IHN0YXRlLnBoYXNlO1xuICAgIGdhbWVIYW5kbGUuc3RhdGUub3BlcmF0aW9uc1VzZWQgPSBzdGF0ZS5vcGVyYXRpb25zVXNlZDtcbiAgICBnYW1lSGFuZGxlLnN0YXRlLm1heE9wZXJhdGlvbnMgPSBzdGF0ZS5tYXhPcGVyYXRpb25zO1xuICAgIGdhbWVIYW5kbGUuc3RhdGUuaHVtYW5zUmVtYWluaW5nID0gaHVtYW5zUmVtYWluaW5nO1xuICAgIGdhbWVIYW5kbGUuc3RhdGUuYWxpZW5zUmVtYWluaW5nID0gYWxpZW5zUmVtYWluaW5nO1xuICAgIGdhbWVIYW5kbGUuc3RhdGUuc2NvcmUgPVxuICAgICAgc3RhdGUubW9kZSA9PT0gJ3N1cnZpdmFsJyA/IGh1bWFuc1JlbWFpbmluZyA6IDkgLSBodW1hbnNSZW1haW5pbmc7XG4gICAgZ2FtZUhhbmRsZS5zdGF0ZS5saXZlcyA9IHN0YXRlLm1heFR1cm5zIC0gc3RhdGUudHVybiArIDE7XG4gICAgZ2FtZUhhbmRsZS5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICB4OiBwcmltYXJ5VW5pdCA/IHByaW1hcnlVbml0LnJvb20gOiAwLFxuICAgICAgeTogc3RhdGUudHVybixcbiAgICB9O1xuICB9XG5cbiAgd2luZG93LmdhbWUgPSBnYW1lSGFuZGxlO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdjbGljaydcbiAgfCAnYmxvY2snXG4gIHwgJ3BpY2t1cCdcbiAgfCAncmVkaXJlY3QnXG4gIHwgJ2hvcCdcbiAgfCAnYm9uaydcbiAgfCAnaW52YWRlJ1xuICB8ICdiaXJ0aCdcbiAgfCAnYWxlcnQnXG4gIHwgJ3RyYXAnXG4gIHwgJ3ZpY3RvcnknXG4gIHwgJ2dhbWVvdmVyJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhOYW1lLCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtRGVzaXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVBsYXlQZW5kaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU291bmRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrTGlzdGVuZXJzQXR0YWNoZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHJlYWRvbmx5IGhhbmRsZUZpcnN0R2VzdHVyZSA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIH07XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHJldHVybjtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ20ub2dnJywgJ2Fzc2V0cy9hdWRpby9iZ20ubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIG9ucGxheTogKGlkKSA9PiB7XG4gICAgICAgIHRoaXMuYmdtU291bmRJZCA9IGlkO1xuICAgICAgICB0aGlzLmJnbVBsYXlQZW5kaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnJlbW92ZVVubG9ja0xpc3RlbmVycygpO1xuICAgICAgfSxcbiAgICAgIG9ucGxheWVycm9yOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYmdtUGxheVBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5iZ21Tb3VuZElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5hdHRhY2hVbmxvY2tMaXN0ZW5lcnMoKTtcbiAgICAgICAgdGhpcy5iZ20/Lm9uY2UoJ3VubG9jaycsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5iZ21EZXNpcmVkICYmICF0aGlzLmlzQmdtUGxheWluZygpKSB7XG4gICAgICAgICAgICB0aGlzLnBsYXlCZ21PbmNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgICBvbmxvYWRlcnJvcjogKCkgPT4ge1xuICAgICAgICB0aGlzLmJnbVBsYXlQZW5kaW5nID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgb25zdG9wOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYmdtUGxheVBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5iZ21Tb3VuZElkID0gbnVsbDtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBjb25zdCBzZnhDb25maWc6IEFycmF5PFtTZnhOYW1lLCBzdHJpbmcsIG51bWJlcl0+ID0gW1xuICAgICAgWydjbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsIDAuNDVdLFxuICAgICAgWydibG9jaycsICdhc3NldHMvYXVkaW8vc2Z4X2Jsb2NrLndhdicsIDAuNV0sXG4gICAgICBbJ3BpY2t1cCcsICdhc3NldHMvYXVkaW8vc2Z4X3BpY2t1cC53YXYnLCAwLjRdLFxuICAgICAgWydyZWRpcmVjdCcsICdhc3NldHMvYXVkaW8vc2Z4X3JlZGlyZWN0LndhdicsIDAuNV0sXG4gICAgICBbJ2hvcCcsICdhc3NldHMvYXVkaW8vc2Z4X2hvcC53YXYnLCAwLjI4XSxcbiAgICAgIFsnYm9uaycsICdhc3NldHMvYXVkaW8vc2Z4X2Jvbmsud2F2JywgMC40OF0sXG4gICAgICBbJ2ludmFkZScsICdhc3NldHMvYXVkaW8vc2Z4X2ludmFkZS53YXYnLCAwLjU1XSxcbiAgICAgIFsnYmlydGgnLCAnYXNzZXRzL2F1ZGlvL3NmeF9iaXJ0aC53YXYnLCAwLjVdLFxuICAgICAgWydhbGVydCcsICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsIDAuNDVdLFxuICAgICAgWyd0cmFwJywgJ2Fzc2V0cy9hdWRpby9zZnhfdHJhcC53YXYnLCAwLjU1XSxcbiAgICAgIFsndmljdG9yeScsICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JywgMC42XSxcbiAgICAgIFsnZ2FtZW92ZXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9nYW1lb3Zlci53YXYnLCAwLjU1XSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBbbmFtZSwgc3JjLCB2b2x1bWVdIG9mIHNmeENvbmZpZykge1xuICAgICAgdGhpcy5zZnhbbmFtZV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW3NyY10sXG4gICAgICAgIHZvbHVtZSxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBBdHRlbXB0IHRvIHN0YXJ0IEJHTSBpbW1lZGlhdGVseSAoZS5nLiBvbiB0aXRsZSBzY3JlZW4gYm9vdCkuXG4gICAqIElmIHRoZSBicm93c2VyIGJsb2NrcyBhdXRvcGxheSB1bnRpbCBhIHVzZXIgZ2VzdHVyZSwgYXJtcyBvbmUtc2hvdFxuICAgKiBwb2ludGVyL2tleSBsaXN0ZW5lcnMgc28gQkdNIHN0YXJ0cyBjbGVhbmx5IG9uIHRoZSBmaXJzdCBpbnRlcmFjdGlvbi5cbiAgICovXG4gIHN0YXJ0VGl0bGVCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5pbml0KCk7XG4gICAgdGhpcy5iZ21EZXNpcmVkID0gdHJ1ZTtcblxuICAgIGlmICh0aGlzLmlzQmdtUGxheWluZygpKSB7XG4gICAgICB0aGlzLnJlbW92ZVVubG9ja0xpc3RlbmVycygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXR0YWNoVW5sb2NrTGlzdGVuZXJzKCk7XG5cbiAgICBjb25zdCBjdHggPSBIb3dsZXIuY3R4O1xuICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmVzdW1lUHJvbWlzZSA9IGN0eC5yZXN1bWUoKTtcbiAgICAgICAgaWYgKHJlc3VtZVByb21pc2UgJiYgdHlwZW9mIHJlc3VtZVByb21pc2UudGhlbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHZvaWQgcmVzdW1lUHJvbWlzZVxuICAgICAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgICAgICBpZiAoSG93bGVyLmN0eD8uc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgICAgICAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHRoaXMucmVtb3ZlVW5sb2NrTGlzdGVuZXJzKCk7XG4gICAgICAgICAgICAgICAgaWYgKHRoaXMuYmdtRGVzaXJlZCAmJiAhdGhpcy5pc0JnbVBsYXlpbmcoKSkge1xuICAgICAgICAgICAgICAgICAgdGhpcy5wbGF5QmdtT25jZSgpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgICAgIC8vIEF1dG9wbGF5IGJsb2NrZWQ7IGdlc3R1cmUgbGlzdGVuZXJzIHJlbWFpbiBhdHRhY2hlZC5cbiAgICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gQXV0b3BsYXkgYmxvY2tlZDsgZ2VzdHVyZSBsaXN0ZW5lcnMgcmVtYWluIGF0dGFjaGVkLlxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGxheUJnbU9uY2UoKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuaW5pdCgpO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuYmdtRGVzaXJlZCA9IHRydWU7XG5cbiAgICBjb25zdCBjdHggPSBIb3dsZXIuY3R4O1xuICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmVzdW1lUHJvbWlzZSA9IGN0eC5yZXN1bWUoKTtcbiAgICAgICAgaWYgKHJlc3VtZVByb21pc2UgJiYgdHlwZW9mIHJlc3VtZVByb21pc2UudGhlbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHZvaWQgcmVzdW1lUHJvbWlzZVxuICAgICAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgICAgICBpZiAodGhpcy5iZ21EZXNpcmVkICYmICF0aGlzLmlzQmdtUGxheWluZygpKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5wbGF5QmdtT25jZSgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAgICAgLy8gSWdub3JlIGlmIHN0aWxsIGJsb2NrZWQ7IGxpc3RlbmVyIHJlbWFpbnMgYXZhaWxhYmxlIGlmIG5lZWRlZC5cbiAgICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIHJlc3VtZSBlcnJvcnMuXG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmlzQmdtUGxheWluZygpKSB7XG4gICAgICB0aGlzLnBsYXlCZ21PbmNlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVtb3ZlVW5sb2NrTGlzdGVuZXJzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5QmdtT25jZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdtIHx8ICF0aGlzLmJnbURlc2lyZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5pc0JnbVBsYXlpbmcoKSB8fCB0aGlzLmJnbVBsYXlQZW5kaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBsb2FkU3RhdGUgPSB0eXBlb2YgdGhpcy5iZ20uc3RhdGUgPT09ICdmdW5jdGlvbicgPyB0aGlzLmJnbS5zdGF0ZSgpIDogJ2xvYWRlZCc7XG4gICAgaWYgKGxvYWRTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gICAgICB0aGlzLmJnbVBsYXlQZW5kaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtLm9uY2UoJ2xvYWQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYmdtUGxheVBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgaWYgKCF0aGlzLmJnbURlc2lyZWQgfHwgdGhpcy5pc0JnbVBsYXlpbmcoKSkgcmV0dXJuO1xuICAgICAgICBjb25zdCBjdHggPSBIb3dsZXIuY3R4O1xuICAgICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmF0dGFjaFVubG9ja0xpc3RlbmVycygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnBsYXlCZ21PbmNlKCk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmJnbVBsYXlQZW5kaW5nID0gdHJ1ZTtcbiAgICBjb25zdCBpZCA9IHRoaXMuYmdtLnBsYXkoKTtcbiAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5iZ21Tb3VuZElkID0gaWQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhdHRhY2hVbmxvY2tMaXN0ZW5lcnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrTGlzdGVuZXJzQXR0YWNoZWQgfHwgdHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0xpc3RlbmVyc0F0dGFjaGVkID0gdHJ1ZTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZUZpcnN0R2VzdHVyZSwgeyBjYXB0dXJlOiB0cnVlLCBwYXNzaXZlOiB0cnVlIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5oYW5kbGVGaXJzdEdlc3R1cmUsIHsgY2FwdHVyZTogdHJ1ZSwgcGFzc2l2ZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHRoaXMuaGFuZGxlRmlyc3RHZXN0dXJlLCB7IGNhcHR1cmU6IHRydWUsIHBhc3NpdmU6IHRydWUgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZVVubG9ja0xpc3RlbmVycygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrTGlzdGVuZXJzQXR0YWNoZWQgfHwgdHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0xpc3RlbmVyc0F0dGFjaGVkID0gZmFsc2U7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5oYW5kbGVGaXJzdEdlc3R1cmUsIHRydWUpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5oYW5kbGVGaXJzdEdlc3R1cmUsIHRydWUpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdGhpcy5oYW5kbGVGaXJzdEdlc3R1cmUsIHRydWUpO1xuICB9XG5cbiAgaXNCZ21QbGF5aW5nKCk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5iZ20pIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGhpcy5iZ21Tb3VuZElkICE9PSBudWxsID8gdGhpcy5iZ20ucGxheWluZyh0aGlzLmJnbVNvdW5kSWQpIDogdGhpcy5iZ20ucGxheWluZygpO1xuICB9XG5cbiAgaXNVbmxvY2tlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy51bmxvY2tlZDtcbiAgfVxuXG4gIHBsYXkobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtuYW1lXTtcbiAgICBpZiAoc291bmQpIHtcbiAgICAgIHNvdW5kLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtRGVzaXJlZCAmJiAhdGhpcy5pc0JnbVBsYXlpbmcoKSkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMucmVtb3ZlVW5sb2NrTGlzdGVuZXJzKCk7XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZWRTdGF0cyB7XG4gIGNsZWFyczogbnVtYmVyO1xuICBiZXN0VHVybjogbnVtYmVyIHwgbnVsbDtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmNvbnN0IERFRkFVTFRfU1RBVFM6IFNhdmVkU3RhdHMgPSB7XG4gIGNsZWFyczogMCxcbiAgYmVzdFR1cm46IG51bGwsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZWRTdGF0cygpOiBQcm9taXNlPFNhdmVkU3RhdHM+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlKSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGZTdG9yYWdlLmdldDxQYXJ0aWFsPFNhdmVkU3RhdHM+PignbmVvbl9pbnZhc2lvbl9zdGF0cycsIERFRkFVTFRfU1RBVFMpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKGRhdGEpIHtcbiAgICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TVEFUUywgLi4uZGF0YSB9O1xuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKCduZW9uX2ludmFzaW9uX3N0YXRzJyk7XG4gICAgaWYgKHJhdykge1xuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TVEFUUywgLi4uSlNPTi5wYXJzZShyYXcpIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjb25zdCByYXdNZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoJ25lb25faW52YXNpb25fc3RhdHMnKTtcbiAgICBpZiAocmF3TWVtKSB7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NUQVRTLCAuLi5KU09OLnBhcnNlKHJhd01lbSkgfTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgLi4uREVGQVVMVF9TVEFUUyB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRzKHN0YXRzOiBTYXZlZFN0YXRzKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZSkge1xuICAgICAgYXdhaXQgcGZTdG9yYWdlLnNldCgnbmVvbl9pbnZhc2lvbl9zdGF0cycsIHN0YXRzKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cblxuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoc3RhdHMpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbSgnbmVvbl9pbnZhc2lvbl9zdGF0cycsIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoJ25lb25faW52YXNpb25fc3RhdHMnLCBzZXJpYWxpemVkKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgVmljdG9yeUZpcmV3b3JrcyB9IGZyb20gJy4vZmlyZXdvcmtzJztcbmltcG9ydCB7XG4gIEFMTF9ST0FEUyxcbiAgQUxMX1JPT01TLFxuICBhZHZhbmNlRHJhZ1BhdGgsXG4gIGFzc2lnblR1cm5EZXN0aW5hdGlvbnMsXG4gIGNyZWF0ZUluaXRpYWxQdXp6bGVTdGF0ZSxcbiAgZXZhbHVhdGVSZXN1bHRQaGFzZSxcbiAgZ2V0Q29udHJvbGxhYmxlS2luZCxcbiAgZ2V0RWZmZWN0aXZlSHVtYW5Sb3V0ZSxcbiAgaXNSb3V0ZVByZWZpeCxcbiAgcHJlZGljdFRoaW5raW5nVHVybixcbiAgcmVkaXJlY3RBbGllbixcbiAgcmVzb2x2ZU1vdmVtZW50UGhhc2UsXG4gIHJvYWRLZXksXG4gIHJvb21Ub0dyaWQsXG4gIHJvdXRlc0VxdWFsLFxuICB0b2dnbGVSb2FkQmxvY2ssXG59IGZyb20gJy4vcHV6emxlJztcbmltcG9ydCB7XG4gIFRVVE9SSUFMX1NURVBfQ09VTlQsXG4gIGNyZWF0ZVR1dG9yaWFsU3RlcFN0YXRlLFxuICBtYXJrVHV0b3JpYWxTdGVwQ29tcGxldGVkLFxuICBwcmVwYXJlVHV0b3JpYWxOZXh0VHVybixcbiAgcmVmcmVzaFR1dG9yaWFsTWV0YSxcbn0gZnJvbSAnLi90dXRvcmlhbCc7XG5pbXBvcnQge1xuICBDaGFyYWN0ZXJTdGF0ZSxcbiAgR2FtZU1vZGUsXG4gIE1vdmVtZW50UGxhbixcbiAgUHV6emxlU3RhdGUsXG4gIFJlc3VsdE91dGNvbWUsXG4gIFJvYWRLZXksXG4gIFJvb21JZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBSb29tQm91bmRzIHtcbiAgaWQ6IFJvb21JZDtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgbGVmdDogbnVtYmVyO1xuICB0b3A6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUm9hZEJvdW5kcyB7XG4gIGtleTogUm9hZEtleTtcbiAgYTogUm9vbUlkO1xuICBiOiBSb29tSWQ7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIHgyOiBudW1iZXI7XG4gIHkyOiBudW1iZXI7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIGhvcml6b250YWw6IGJvb2xlYW47XG4gIGhpdFc6IG51bWJlcjtcbiAgaGl0SDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ2hhclZpc3VhbCB7XG4gIGlkOiBzdHJpbmc7XG4gIHZhcmlhbnRJbmRleDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNoYWRvdzogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBhbGVydEJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBidWJibGU6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJ1YmJsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBvcmRlckJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBvcmRlclRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdGF0dXNUYWc6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgc2xvdFg6IG51bWJlcjtcbiAgc2xvdFk6IG51bWJlcjtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbiAgaXNBbmltYXRpbmc6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVIb29rcyB7XG4gIG9uU3RhdGVDaGFuZ2VkOiAoc3RhdGU6IFB1enpsZVN0YXRlKSA9PiB2b2lkO1xuICBvblRvYXN0OiAobWVzc2FnZTogc3RyaW5nKSA9PiB2b2lkO1xuICBvblZpY3RvcnlDbGVhcmVkOiAodHVybjogbnVtYmVyKSA9PiB2b2lkO1xuICBvbk1vZGVCYW5uZXI6IChtb2RlOiAnaW52YXNpb24nIHwgJ3N1cnZpdmFsJykgPT4gdm9pZDtcbiAgaXNSdWxlc09wZW46ICgpID0+IGJvb2xlYW47XG59XG5cbmNvbnN0IEZPTlRfU1RBQ0sgPSBgJ1ZhcmVsYVJvdW5kJywgJ0hpcmFnaW5vIE1hcnUgR290aGljIFByb04nLCAnUm91bmRlZCBNcGx1cyAxYycsICdZdSBHb3RoaWMnLCAnTWVpcnlvJywgc2Fucy1zZXJpZmA7XG5jb25zdCBESVNQTEFZX0ZPTlRfU1RBQ0sgPSBgJ0xpbGl0YU9uZScsICdWYXJlbGFSb3VuZCcsICdIaXJhZ2lubyBNYXJ1IEdvdGhpYyBQcm9OJywgJ1l1IEdvdGhpYycsIHNhbnMtc2VyaWZgO1xuXG5mdW5jdGlvbiBoYXNoVmFyaWFudEluZGV4KGlkOiBzdHJpbmcpOiBudW1iZXIge1xuICBjb25zdCBudW0gPSBOdW1iZXIoaWQucmVwbGFjZSgvXFxEL2csICcnKSk7XG4gIGlmICghTnVtYmVyLmlzTmFOKG51bSkgJiYgbnVtID4gMCkge1xuICAgIHJldHVybiAobnVtIC0gMSkgJSA0O1xuICB9XG4gIGxldCBoID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBpZC5sZW5ndGg7IGkrKykge1xuICAgIGggPSAoaCAqIDMxICsgaWQuY2hhckNvZGVBdChpKSkgfCAwO1xuICB9XG4gIHJldHVybiBNYXRoLmFicyhoKSAlIDQ7XG59XG5cbmV4cG9ydCBjbGFzcyBCb2FyZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHB1enpsZVN0YXRlITogUHV6emxlU3RhdGU7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgaG9va3MhOiBTY2VuZUhvb2tzO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyRG90czogQXJyYXk8e1xuICAgIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLlNoYXBlO1xuICAgIHNwZWVkOiBudW1iZXI7XG4gICAgcGhhc2U6IG51bWJlcjtcbiAgICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgICB0d2lua2xlU2NhbGU6IGJvb2xlYW47XG4gIH0+ID0gW107XG5cbiAgcHJpdmF0ZSBib2FyZEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyYXBHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb3V0ZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHR1dG9yaWFsR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZWZmZWN0R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSByb29tQm91bmRzID0gbmV3IE1hcDxSb29tSWQsIFJvb21Cb3VuZHM+KCk7XG4gIHByaXZhdGUgcm9hZEJvdW5kcyA9IG5ldyBNYXA8Um9hZEtleSwgUm9hZEJvdW5kcz4oKTtcbiAgcHJpdmF0ZSByb29tTGFiZWxzID0gbmV3IE1hcDxSb29tSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PigpO1xuICBwcml2YXRlIHJvb21TdGF0dXNUYWdzID0gbmV3IE1hcDxSb29tSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI+KCk7XG4gIHByaXZhdGUgcm9hZFpvbmVzID0gbmV3IE1hcDxSb2FkS2V5LCBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZT4oKTtcbiAgcHJpdmF0ZSByb2FkSG92ZXJUb29sdGlwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByb2FkSG92ZXJUb29sdGlwQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcm9hZEhvdmVyVG9vbHRpcFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhbGVydEhvdmVyVG9vbHRpcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYWxlcnRIb3ZlclRvb2x0aXBCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhbGVydEhvdmVyVG9vbHRpcFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGNoYXJWaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIENoYXJWaXN1YWw+KCk7XG5cbiAgcHJpdmF0ZSBob3ZlcmVkUm9hZDogUm9hZEtleSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRDaGFySWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkQWxpZW5JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBkcmFnZ2luZ0FsaWVuSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdHaG9zdDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0hvdmVyUm9vbTogUm9vbUlkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1BhdGg6IFJvb21JZFtdID0gW107XG4gIHByaXZhdGUgbGFzdERyYWdYID0gMDtcbiAgcHJpdmF0ZSBsYXN0RHJhZ1BvaW50ZXJYID0gMDtcbiAgcHJpdmF0ZSBsYXN0RHJhZ1BvaW50ZXJZID0gMDtcblxuICBwcml2YXRlIHJvb21TaXplID0gMTQwO1xuICBwcml2YXRlIHJvYWRHYXAgPSA0ODtcbiAgcHJpdmF0ZSByZXN1bHRUaW1lcnM6IFBoYXNlci5UaW1lLlRpbWVyRXZlbnRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVR3ZWVuczogUGhhc2VyLlR3ZWVucy5Ud2VlbltdID0gW107XG4gIHByaXZhdGUgY2VsZWJyYXRpb25UaW1lcjogUGhhc2VyLlRpbWUuVGltZXJFdmVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNlbGVicmF0aW9uT2JqZWN0czogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIHJlc3VsdFZmeE9iamVjdHM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSB2aWN0b3J5RmlyZXdvcmtzOiBWaWN0b3J5RmlyZXdvcmtzIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB2aXN1YWxUcmFwc092ZXJyaWRlOiBTZXQ8Um9hZEtleT4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkZWZlcnJlZENvbnZlcnNpb25WaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIHsgd2FzQWxlcnRlZDogYm9vbGVhbiB9PigpO1xuICBwcml2YXRlIGRlZmVycmVkQmlydGhDaGFySWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgcHJpdmF0ZSBpc0Rlc3Ryb3llZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9hcmRTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE6IHsgYXVkaW86IEF1ZGlvTWFuYWdlcjsgaG9va3M6IFNjZW5lSG9va3MgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBkYXRhLmF1ZGlvO1xuICAgIHRoaXMuaG9va3MgPSBkYXRhLmhvb2tzO1xuICAgIHRoaXMuaXNEZXN0cm95ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmhvdmVyZWRSb2FkID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyZWRDaGFySWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRBbGllbklkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nQWxpZW5JZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnSG92ZXJSb29tID0gbnVsbDtcbiAgICB0aGlzLmRyYWdQYXRoID0gW107XG4gICAgdGhpcy5kcmFnR2hvc3QgPSBudWxsO1xuICAgIHRoaXMubGFzdERyYWdYID0gMDtcbiAgICB0aGlzLmxhc3REcmFnUG9pbnRlclggPSAwO1xuICAgIHRoaXMubGFzdERyYWdQb2ludGVyWSA9IDA7XG4gICAgdGhpcy52aXN1YWxUcmFwc092ZXJyaWRlID0gbnVsbDtcbiAgICB0aGlzLmRlZmVycmVkQ29udmVyc2lvblZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmRlZmVycmVkQmlydGhDaGFySWRzLmNsZWFyKCk7XG4gICAgdGhpcy5yZXN1bHRWZnhPYmplY3RzID0gW107XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaHVtYW5zX3Bhc3RlbCcsICdhc3NldHMvc3ByaXRlcy9odW1hbnNfcGFzdGVsLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdodW1hbnNfYWxlcnQnLCAnYXNzZXRzL3Nwcml0ZXMvaHVtYW5zX2FsZXJ0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdhbGllbnMnLCAnYXNzZXRzL3Nwcml0ZXMvYWxpZW5zLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgY29uc3QgZndDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1maXJld29ya3MtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIHRoaXMudmljdG9yeUZpcmV3b3JrcyA9IG5ldyBWaWN0b3J5RmlyZXdvcmtzKGZ3Q2FudmFzKTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgaW1hZ2UgKyBzdWJ0bGUgdHdpbmtsaW5nIHN0YXIgcGFydGljbGVzXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodyAvIDIsIGggLyAyLCAnc3BhY2VfYmcnKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmZpdEJhY2tncm91bmQodywgaCk7XG4gICAgdGhpcy5jcmVhdGVBbWJpZW50U3RhcnModywgaCk7XG5cbiAgICAvLyAyLiBMYXllcmVkIGdyYXBoaWNzXG4gICAgdGhpcy5ib2FyZEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnRyYXBHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5yb3V0ZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnR1dG9yaWFsR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcbiAgICB0aGlzLmVmZmVjdEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyAzLiBDcmVhdGUgcm9vbSBudW1iZXIgbGFiZWxzICYgcm9hZCBjbGljayB6b25lc1xuICAgIHRoaXMuY3JlYXRlQm9hcmRJbnRlcmFjdGl2ZUVsZW1lbnRzKCk7XG5cbiAgICAvLyA0LiBEcmFnIHBvaW50ZXIgaGFuZGxlcnMgb24gc2NlbmUgaW5wdXRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ3BvaW50ZXJkb3duJyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRseU92ZXIubGVuZ3RoID09PSAwICYmICh0aGlzLmhvdmVyZWRDaGFySWQgIT09IG51bGwgfHwgdGhpcy5ob3ZlcmVkUm9hZCAhPT0gbnVsbCkpIHtcbiAgICAgICAgICB0aGlzLmNsZWFySG92ZXJUb29sdGlwcygpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgdGhpcy5pc0Rlc3Ryb3llZCA9IHRydWU7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXAsIHRoaXMpO1xuICAgICAgdGhpcy5jbGVhckFsbEFuaW1hdGlvbnMoKTtcbiAgICAgIHRoaXMudmljdG9yeUZpcmV3b3Jrcz8uc3RvcCgpO1xuICAgIH0pO1xuXG4gICAgLy8gNS4gSW5pdGlhbGl6ZSBwdXp6bGUgc3RhdGUgb24gdGl0bGUgc2NyZWVuIChvciBzdGFydCBpbW1lZGlhdGVseSBpZiBTdGFydCB3YXMgY2xpY2tlZCBkdXJpbmcgcHJlbG9hZClcbiAgICBjb25zdCBpbml0aWFsTW9kZTogR2FtZU1vZGUgPSB0aGlzLnBlbmRpbmdTdGFydE1vZGUgPz8gdGhpcy5jdXJyZW50TW9kZTtcbiAgICB0aGlzLmN1cnJlbnRNb2RlID0gaW5pdGlhbE1vZGU7XG4gICAgaWYgKHRoaXMucGVuZGluZ1N0YXJ0TW9kZSA9PT0gJ3R1dG9yaWFsJykge1xuICAgICAgdGhpcy5wdXp6bGVTdGF0ZSA9IGNyZWF0ZVR1dG9yaWFsU3RlcFN0YXRlKDApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBub3JtYWxNb2RlID0gaW5pdGlhbE1vZGUgPT09ICdzdXJ2aXZhbCcgPyAnc3Vydml2YWwnIDogJ2ludmFzaW9uJztcbiAgICAgIHRoaXMucHV6emxlU3RhdGUgPSBjcmVhdGVJbml0aWFsUHV6emxlU3RhdGUoXG4gICAgICAgIHRoaXMucGVuZGluZ1N0YXJ0TW9kZSA/ICdwbGF5aW5nJyA6ICd0aXRsZScsXG4gICAgICAgIG5vcm1hbE1vZGUsXG4gICAgICApO1xuICAgIH1cbiAgICBjb25zdCBzdGFydGVkTW9kZSA9IHRoaXMucGVuZGluZ1N0YXJ0TW9kZTtcbiAgICB0aGlzLnBlbmRpbmdTdGFydE1vZGUgPSBudWxsO1xuICAgIHRoaXMuaG9va3Mub25TdGF0ZUNoYW5nZWQodGhpcy5wdXp6bGVTdGF0ZSk7XG4gICAgdGhpcy5yZWxheW91dCh3LCBoKTtcbiAgICB0aGlzLnJlYnVpbGRDaGFyYWN0ZXJWaXN1YWxzKCk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICAgIGlmIChzdGFydGVkTW9kZSA9PT0gJ2ludmFzaW9uJyB8fCBzdGFydGVkTW9kZSA9PT0gJ3N1cnZpdmFsJykge1xuICAgICAgdGhpcy5ob29rcy5vbk1vZGVCYW5uZXIoc3RhcnRlZE1vZGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudE1vZGU6IEdhbWVNb2RlID0gJ2ludmFzaW9uJztcbiAgcHJpdmF0ZSBsYXN0Tm9ybWFsTW9kZTogJ2ludmFzaW9uJyB8ICdzdXJ2aXZhbCcgPSAnaW52YXNpb24nO1xuICBwcml2YXRlIHBlbmRpbmdTdGFydE1vZGU6IEdhbWVNb2RlIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVSb29tcygpOiBSb29tSWRbXSB7XG4gICAgcmV0dXJuIHRoaXMucHV6emxlU3RhdGU/LmFjdGl2ZVJvb21zID8/IEFMTF9ST09NUztcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlUm9hZHMoKTogQXJyYXk8W1Jvb21JZCwgUm9vbUlkXT4ge1xuICAgIGlmICghdGhpcy5wdXp6bGVTdGF0ZT8uYWN0aXZlUm9vbXMpIHJldHVybiBBTExfUk9BRFM7XG4gICAgY29uc3Qgcm9vbVNldCA9IG5ldyBTZXQ8Um9vbUlkPih0aGlzLnB1enpsZVN0YXRlLmFjdGl2ZVJvb21zKTtcbiAgICByZXR1cm4gQUxMX1JPQURTLmZpbHRlcigoW2EsIGJdKSA9PiByb29tU2V0LmhhcyhhKSAmJiByb29tU2V0LmhhcyhiKSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRGcm9tVGl0bGUobW9kZTogR2FtZU1vZGUgPSAnaW52YXNpb24nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuY3VycmVudE1vZGUgPSBtb2RlO1xuICAgIGlmIChtb2RlID09PSAnaW52YXNpb24nIHx8IG1vZGUgPT09ICdzdXJ2aXZhbCcpIHtcbiAgICAgIHRoaXMubGFzdE5vcm1hbE1vZGUgPSBtb2RlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMucHV6emxlU3RhdGUpIHtcbiAgICAgIHRoaXMucGVuZGluZ1N0YXJ0TW9kZSA9IG1vZGU7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChtb2RlICE9PSAndHV0b3JpYWwnICYmIHRoaXMucHV6emxlU3RhdGUubW9kZSA9PT0gbW9kZSAmJiB0aGlzLnB1enpsZVN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5wdXp6bGVTdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgdGhpcy5yZWxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgICB0aGlzLmxheW91dENoYXJhY3RlcnNJbnN0YW50KCk7XG4gICAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gICAgICB0aGlzLmhvb2tzLm9uTW9kZUJhbm5lcihtb2RlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmNsZWFyQWxsQW5pbWF0aW9ucygpO1xuICAgIHRoaXMuaG92ZXJlZFJvYWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEFsaWVuSWQgPSBudWxsO1xuICAgIHRoaXMuY2FuY2VsRHJhZygpO1xuXG4gICAgaWYgKG1vZGUgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIHRoaXMucHV6emxlU3RhdGUgPSBjcmVhdGVUdXRvcmlhbFN0ZXBTdGF0ZSgwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wdXp6bGVTdGF0ZSA9IGNyZWF0ZUluaXRpYWxQdXp6bGVTdGF0ZSgncGxheWluZycsIG1vZGUpO1xuICAgIH1cbiAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgIHRoaXMucmVsYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVidWlsZENoYXJhY3RlclZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gICAgaWYgKG1vZGUgPT09ICdpbnZhc2lvbicgfHwgbW9kZSA9PT0gJ3N1cnZpdmFsJykge1xuICAgICAgdGhpcy5ob29rcy5vbk1vZGVCYW5uZXIobW9kZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJldHVyblRvVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLmNsZWFyQWxsQW5pbWF0aW9ucygpO1xuICAgIHRoaXMuaG92ZXJlZFJvYWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEFsaWVuSWQgPSBudWxsO1xuICAgIHRoaXMuY2FuY2VsRHJhZygpO1xuXG4gICAgdGhpcy5jdXJyZW50TW9kZSA9IHRoaXMubGFzdE5vcm1hbE1vZGU7XG4gICAgdGhpcy5wdXp6bGVTdGF0ZSA9IGNyZWF0ZUluaXRpYWxQdXp6bGVTdGF0ZSgndGl0bGUnLCB0aGlzLmxhc3ROb3JtYWxNb2RlKTtcbiAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgIHRoaXMucmVsYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVidWlsZENoYXJhY3RlclZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLmNsZWFyQWxsQW5pbWF0aW9ucygpO1xuICAgIHRoaXMuaG92ZXJlZFJvYWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEFsaWVuSWQgPSBudWxsO1xuICAgIHRoaXMuY2FuY2VsRHJhZygpO1xuXG4gICAgaWYgKHRoaXMuY3VycmVudE1vZGUgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIGNvbnN0IHN0ZXBJZHggPSB0aGlzLnB1enpsZVN0YXRlLnR1dG9yaWFsPy5zdGVwSW5kZXggPz8gMDtcbiAgICAgIHRoaXMucHV6emxlU3RhdGUgPSBjcmVhdGVUdXRvcmlhbFN0ZXBTdGF0ZShzdGVwSWR4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wdXp6bGVTdGF0ZSA9IGNyZWF0ZUluaXRpYWxQdXp6bGVTdGF0ZSgncGxheWluZycsIHRoaXMuY3VycmVudE1vZGUpO1xuICAgIH1cbiAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgIHRoaXMucmVsYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVidWlsZENoYXJhY3RlclZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gICAgaWYgKHRoaXMuY3VycmVudE1vZGUgPT09ICdpbnZhc2lvbicgfHwgdGhpcy5jdXJyZW50TW9kZSA9PT0gJ3N1cnZpdmFsJykge1xuICAgICAgdGhpcy5ob29rcy5vbk1vZGVCYW5uZXIodGhpcy5jdXJyZW50TW9kZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGFkdmFuY2VUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucHV6emxlU3RhdGUubW9kZSAhPT0gJ3R1dG9yaWFsJyB8fCAhdGhpcy5wdXp6bGVTdGF0ZS50dXRvcmlhbCkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHRJZHggPSB0aGlzLnB1enpsZVN0YXRlLnR1dG9yaWFsLnN0ZXBJbmRleCArIDE7XG4gICAgaWYgKG5leHRJZHggPj0gVFVUT1JJQUxfU1RFUF9DT1VOVCkgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLmNsZWFyQWxsQW5pbWF0aW9ucygpO1xuICAgIHRoaXMuaG92ZXJlZFJvYWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEFsaWVuSWQgPSBudWxsO1xuICAgIHRoaXMuY2FuY2VsRHJhZygpO1xuXG4gICAgdGhpcy5wdXp6bGVTdGF0ZSA9IGNyZWF0ZVR1dG9yaWFsU3RlcFN0YXRlKG5leHRJZHgpO1xuICAgIHRoaXMuaG9va3Mub25TdGF0ZUNoYW5nZWQodGhpcy5wdXp6bGVTdGF0ZSk7XG4gICAgdGhpcy5yZWxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZWJ1aWxkQ2hhcmFjdGVyVmlzdWFscygpO1xuICAgIHRoaXMucmVkcmF3Qm9hcmQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyTW92ZW1lbnRQaGFzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ob29rcy5pc1J1bGVzT3BlbigpKSByZXR1cm47XG4gICAgaWYgKHRoaXMucHV6emxlU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wdXp6bGVTdGF0ZS5waGFzZSAhPT0gJ3RoaW5raW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnB1enpsZVN0YXRlLm1vZGUgPT09ICd0dXRvcmlhbCcgJiYgdGhpcy5wdXp6bGVTdGF0ZS50dXRvcmlhbCkge1xuICAgICAgaWYgKCF0aGlzLnB1enpsZVN0YXRlLnR1dG9yaWFsLmNhblN0YXJ0TW92ZSB8fCB0aGlzLnB1enpsZVN0YXRlLnR1dG9yaWFsLnN0ZXBDb21wbGV0ZWQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5jYW5jZWxEcmFnKCk7XG4gICAgdGhpcy5ob3ZlcmVkUm9hZCA9IG51bGw7XG4gICAgdGhpcy5ob3ZlcmVkQ2hhcklkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkQWxpZW5JZCA9IG51bGw7XG5cbiAgICAvLyBQcmVzZXJ2ZSBwcmUtbW92ZSB0cmFwIHZpc2liaWxpdHkgdW50aWwgZWFjaCBzdGVwIHBsYWNlcyBvciB0cmlnZ2VycyBhIHRyYXBcbiAgICB0aGlzLnZpc3VhbFRyYXBzT3ZlcnJpZGUgPSBuZXcgU2V0KHRoaXMucHV6emxlU3RhdGUudHJhcHMpO1xuICAgIGNvbnN0IHBsYW4gPSByZXNvbHZlTW92ZW1lbnRQaGFzZSh0aGlzLnB1enpsZVN0YXRlKTtcbiAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgIHRoaXMucmVkcmF3Qm9hcmQoKTsgLy8gaGlkZXMgdGhpbmtpbmcgc3BlZWNoIGJ1YmJsZXMgJiBob3ZlciBvcmRlclxuXG4gICAgdGhpcy5wbGF5TW92ZW1lbnRBbmltYXRpb24ocGxhbiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNEZXN0cm95ZWQpIHJldHVybjtcbiAgICAgIHRoaXMudmlzdWFsVHJhcHNPdmVycmlkZSA9IG51bGw7XG4gICAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG5cbiAgICAgIGNvbnN0IHByZVJlc3VsdEFsZXJ0ZWQgPSBuZXcgTWFwPHN0cmluZywgYm9vbGVhbj4oKTtcbiAgICAgIGZvciAoY29uc3QgY2ggb2YgdGhpcy5wdXp6bGVTdGF0ZS5jaGFyYWN0ZXJzKSB7XG4gICAgICAgIGlmIChjaC5raW5kID09PSAnaHVtYW4nKSB7XG4gICAgICAgICAgcHJlUmVzdWx0QWxlcnRlZC5zZXQoY2guaWQsIGNoLmFsZXJ0ZWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb25zdCByZXN1bHQgPSBldmFsdWF0ZVJlc3VsdFBoYXNlKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgdGhpcy5kZWZlcnJlZEJpcnRoQ2hhcklkcy5jbGVhcigpO1xuICAgICAgZm9yIChjb25zdCBjaWQgb2YgcmVzdWx0LmJvcm5DaGFySWRzKSB7XG4gICAgICAgIHRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuYWRkKGNpZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMuZ2V0VmlzaWJsZVN0YXRlRm9yVUkoKSk7XG4gICAgICB0aGlzLnBsYXlSZXN1bHRBbmltYXRpb24ocmVzdWx0LCBwcmVSZXN1bHRBbGVydGVkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBbGxBbmltYXRpb25zKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdHcgb2YgdGhpcy5hY3RpdmVUd2VlbnMpIHtcbiAgICAgIGlmICh0dyAmJiB0dy5pc1BsYXlpbmcoKSkgdHcuc3RvcCgpO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVR3ZWVucyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCB0bSBvZiB0aGlzLnJlc3VsdFRpbWVycykge1xuICAgICAgdG0ucmVtb3ZlKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5yZXN1bHRUaW1lcnMgPSBbXTtcblxuICAgIHRoaXMudmlzdWFsVHJhcHNPdmVycmlkZSA9IG51bGw7XG4gICAgdGhpcy5kZWZlcnJlZENvbnZlcnNpb25WaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5kZWZlcnJlZEJpcnRoQ2hhcklkcy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBvYmogb2YgdGhpcy5yZXN1bHRWZnhPYmplY3RzKSB7XG4gICAgICBpZiAob2JqICYmIG9iai5hY3RpdmUpIG9iai5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucmVzdWx0VmZ4T2JqZWN0cyA9IFtdO1xuXG4gICAgdGhpcy52aWN0b3J5RmlyZXdvcmtzPy5zdG9wKCk7XG5cbiAgICBpZiAodGhpcy5jZWxlYnJhdGlvblRpbWVyKSB7XG4gICAgICB0aGlzLmNlbGVicmF0aW9uVGltZXIucmVtb3ZlKGZhbHNlKTtcbiAgICAgIHRoaXMuY2VsZWJyYXRpb25UaW1lciA9IG51bGw7XG4gICAgfVxuICAgIGZvciAoY29uc3Qgb2JqIG9mIHRoaXMuY2VsZWJyYXRpb25PYmplY3RzKSB7XG4gICAgICBvYmouZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNlbGVicmF0aW9uT2JqZWN0cyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCB0YWcgb2YgdGhpcy5yb29tU3RhdHVzVGFncy52YWx1ZXMoKSkge1xuICAgICAgdGFnLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5yb29tU3RhdHVzVGFncy5jbGVhcigpO1xuXG4gICAgaWYgKHRoaXMuZWZmZWN0R3JhcGhpY3MpIHtcbiAgICAgIHRoaXMuZWZmZWN0R3JhcGhpY3MuY2xlYXIoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMudHJhcEdyYXBoaWNzKSB7XG4gICAgICB0aGlzLnRyYXBHcmFwaGljcy5jbGVhcigpO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbEdyYXBoaWNzKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsR3JhcGhpY3MuY2xlYXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpdEJhY2tncm91bmQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSkgcmV0dXJuO1xuICAgIGNvbnN0IHRleCA9IHRoaXMuYmdJbWFnZS50ZXh0dXJlLmdldFNvdXJjZUltYWdlKCkgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgICBjb25zdCB0dyA9IHRleC53aWR0aCB8fCAyMDQ4O1xuICAgIGNvbnN0IHRoID0gdGV4LmhlaWdodCB8fCAxMDI0O1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIHR3LCBoIC8gdGgpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKHNjYWxlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW1iaWVudFN0YXJzKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGFyRG90cy5mb3JFYWNoKChzKSA9PiBzLm9iai5kZXN0cm95KCkpO1xuICAgIHRoaXMuc3RhckRvdHMgPSBbXTtcbiAgICBjb25zdCBwYWxldHRlID0gWzB4NmZmZmU5LCAweGM3N2RmZiwgMHhmZmZmZmYsIDB4ZmZiM2Q5LCAweGZmZTY4MF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0NDsgaSsrKSB7XG4gICAgICBjb25zdCBjb2xvciA9IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHggPSBNYXRoLnJhbmRvbSgpICogdztcbiAgICAgIGNvbnN0IHkgPSBNYXRoLnJhbmRvbSgpICogaDtcbiAgICAgIGNvbnN0IGlzU3BhcmtsZSA9IGkgJSA0ID09PSAwO1xuICAgICAgY29uc3Qgc2hhcGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TaGFwZSA9IGlzU3BhcmtsZVxuICAgICAgICA/IHRoaXMuYWRkLnN0YXIoeCwgeSwgNCwgMS41LCA0LjIgKyAoaSAlIDMpICogMS4xLCBjb2xvciwgMC40OCkuc2V0RGVwdGgoMSlcbiAgICAgICAgOiB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMS4wICsgKGkgJSAzKSAqIDAuNiwgY29sb3IsIDAuMzUpLnNldERlcHRoKDEpO1xuICAgICAgdGhpcy5zdGFyRG90cy5wdXNoKHtcbiAgICAgICAgb2JqOiBzaGFwZSxcbiAgICAgICAgc3BlZWQ6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGJhc2VBbHBoYTogaXNTcGFya2xlID8gMC4yNSA6IDAuMTgsXG4gICAgICAgIHR3aW5rbGVTY2FsZTogaXNTcGFya2xlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCb2FyZEludGVyYWN0aXZlRWxlbWVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgZm9yIChjb25zdCBpZCBvZiBBTExfUk9PTVMpIHtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIFN0cmluZyhpZCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBESVNQTEFZX0ZPTlRfU1RBQ0ssXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNhOGZiZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbihkcHIpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcbiAgICAgIHRoaXMucm9vbUxhYmVscy5zZXQoaWQsIGxibCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbYSwgYl0gb2YgQUxMX1JPQURTKSB7XG4gICAgICBjb25zdCBrZXkgPSByb2FkS2V5KGEsIGIpO1xuICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKDAsIDAsIDQ4LCA0OClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICAgIHpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5ob29rcy5pc1J1bGVzT3BlbigpKSByZXR1cm47XG4gICAgICAgIHRoaXMuaG92ZXJlZFJvYWQgPSBrZXk7XG4gICAgICAgIHRoaXMucmVkcmF3Qm9hcmQoKTtcbiAgICAgIH0pO1xuXG4gICAgICB6b25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5ob3ZlcmVkUm9hZCA9PT0ga2V5KSB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkUm9hZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmhvb2tzLmlzUnVsZXNPcGVuKCkpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdBbGllbklkKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLnB1enpsZVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucHV6emxlU3RhdGUucGhhc2UgIT09ICd0aGlua2luZycpIHJldHVybjtcblxuICAgICAgICBpZiAodGhpcy5wdXp6bGVTdGF0ZS5tb2RlID09PSAndHV0b3JpYWwnICYmIHRoaXMucHV6emxlU3RhdGUudHV0b3JpYWwpIHtcbiAgICAgICAgICBjb25zdCB0dXQgPSB0aGlzLnB1enpsZVN0YXRlLnR1dG9yaWFsO1xuICAgICAgICAgIGlmICghdHV0LmFsbG93Um9hZEJsb2NrIHx8IHR1dC5zdGVwQ29tcGxldGVkKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JvbmsnKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHR1dC5oaWdobGlnaHRSb2FkICYmIGtleSAhPT0gdHV0LmhpZ2hsaWdodFJvYWQgJiYgIXRoaXMucHV6emxlU3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JvbmsnKTtcbiAgICAgICAgICAgIHRoaXMuaG9va3Mub25Ub2FzdCgnXHU1MTQ5XHUzMDYzXHUzMDY2XHUzMDQ0XHUzMDhCXHU5MDUzXHUzMDkyXHUzMEFGXHUzMEVBXHUzMEMzXHUzMEFGXHUzMDU3XHUzMDg4XHUzMDQ2XHVGRjAxJyk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBjb25zdCByZXMgPSB0b2dnbGVSb2FkQmxvY2sodGhpcy5wdXp6bGVTdGF0ZSwga2V5KTtcbiAgICAgICAgaWYgKHJlcy5vaykge1xuICAgICAgICAgIGlmIChyZXMuYmxvY2tlZCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdibG9jaycpO1xuICAgICAgICAgICAgdGhpcy5wdWxzZVJvYWRFZmZlY3Qoa2V5LCAweGZmNGQ2ZCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgICAgIHRoaXMucHVsc2VSb2FkRWZmZWN0KGtleSwgMHg1Y2YyZTgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZWZyZXNoVHV0b3JpYWxNZXRhKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgICAgIHRoaXMucmVmcmVzaENoYXJhY3RlckluZGljYXRvcnMoKTtcbiAgICAgICAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gICAgICAgICAgdGhpcy5ob29rcy5vblN0YXRlQ2hhbmdlZCh0aGlzLnB1enpsZVN0YXRlKTtcbiAgICAgICAgfSBlbHNlIGlmIChyZXMucmVhc29uKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib25rJyk7XG4gICAgICAgICAgdGhpcy5ob29rcy5vblRvYXN0KHJlcy5yZWFzb24pO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5yb2FkWm9uZXMuc2V0KGtleSwgem9uZSk7XG4gICAgfVxuXG4gICAgLy8gUmV1c2FibGUgZmxvYXRpbmcgaG92ZXIgdG9vbHRpcCBmb3IgaW50ZXJhY3RpdmUgcm9hZCBidXR0b25zICgnXHU1QzAxXHU5Mzk2IC0xJyAvICdcdTg5RTNcdTk2NjQgKzEnKVxuICAgIHRoaXMucm9hZEhvdmVyVG9vbHRpcEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnJvYWRIb3ZlclRvb2x0aXBUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfU1RBQ0ssXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihkcHIpO1xuICAgIHRoaXMucm9hZEhvdmVyVG9vbHRpcCA9IHRoaXMuYWRkXG4gICAgICAuY29udGFpbmVyKDAsIDAsIFt0aGlzLnJvYWRIb3ZlclRvb2x0aXBCZywgdGhpcy5yb2FkSG92ZXJUb29sdGlwVGV4dF0pXG4gICAgICAuc2V0RGVwdGgoMTUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBSZXVzYWJsZSBmbG9hdGluZyBob3ZlciB0b29sdGlwIGZvciBhbGVydGVkIGh1bWFucyAoXHU4QjY2XHU2MjEyXHUzMEUyXHUzMEZDXHUzMEM5KVxuICAgIHRoaXMuYWxlcnRIb3ZlclRvb2x0aXBCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5hbGVydEhvdmVyVG9vbHRpcFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9TVEFDSyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTZmMCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oZHByKTtcbiAgICB0aGlzLmFsZXJ0SG92ZXJUb29sdGlwID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW3RoaXMuYWxlcnRIb3ZlclRvb2x0aXBCZywgdGhpcy5hbGVydEhvdmVyVG9vbHRpcFRleHRdKVxuICAgICAgLnNldERlcHRoKDE3KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gZ2FtZVNpemUud2lkdGg7XG4gICAgY29uc3QgaCA9IGdhbWVTaXplLmhlaWdodDtcbiAgICB0aGlzLmZpdEJhY2tncm91bmQodywgaCk7XG4gICAgdGhpcy52aWN0b3J5RmlyZXdvcmtzPy5yZXNpemUoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFyRG90cykge1xuICAgICAgcy5vYmouc2V0UG9zaXRpb24oTWF0aC5yYW5kb20oKSAqIHcsIE1hdGgucmFuZG9tKCkgKiBoKTtcbiAgICB9XG4gICAgdGhpcy5yZWxheW91dCh3LCBoKTtcbiAgICB0aGlzLmxheW91dENoYXJhY3RlcnNJbnN0YW50KCk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTYWZlSW5zZXRzKFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgY29sczogbnVtYmVyLFxuICAgIHJvd3M6IG51bWJlcixcbiAgKTogeyB0b3BTYWZlOiBudW1iZXI7IGJvdHRvbVNhZmU6IG51bWJlcjsgc2lkZVNhZmU6IG51bWJlciB9IHtcbiAgICBjb25zdCBpc1R1dG9yaWFsID0gdGhpcy5wdXp6bGVTdGF0ZT8ubW9kZSA9PT0gJ3R1dG9yaWFsJztcbiAgICBpZiAodyA+PSA5NjAgJiYgaCA+PSA2MDApIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHRvcFNhZmU6IGlzVHV0b3JpYWwgPyAxNjggOiA3NixcbiAgICAgICAgYm90dG9tU2FmZTogNzgsXG4gICAgICAgIHNpZGVTYWZlOiAyNCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3Qgc2lkZVNhZmUgPSB3IDwgNTAwID8gMTAgOiAxNjtcbiAgICBjb25zdCB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJyk7XG4gICAgY29uc3QgdWlWaXNpYmxlID0gQm9vbGVhbih1aUxheWVyICYmIHdpbmRvdy5nZXRDb21wdXRlZFN0eWxlKHVpTGF5ZXIpLmRpc3BsYXkgIT09ICdub25lJyk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0UGhvbmUgPSB3IDw9IDY4MCAmJiBoID4gNTAwO1xuICAgIGxldCB0b3BTYWZlID0gaXNUdXRvcmlhbCA/IChpc1BvcnRyYWl0UGhvbmUgPyAxNTYgOiAxMjApIDogaXNQb3J0cmFpdFBob25lID8gODYgOiA1MjtcbiAgICBpZiAodWlWaXNpYmxlKSB7XG4gICAgICBjb25zdCB0b3BTdGFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3Atc3RhY2snKTtcbiAgICAgIGNvbnN0IHJlY3QgPSB0b3BTdGFjaz8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAocmVjdCAmJiByZWN0LmhlaWdodCA+IDApIHtcbiAgICAgICAgdG9wU2FmZSA9IE1hdGgubWF4KHRvcFNhZmUgKiAwLjYsIE1hdGguY2VpbChyZWN0LmJvdHRvbSkgKyAxMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IGJvdHRvbVNhZmUgPSA2ODtcbiAgICBjb25zdCBhY3Rpb25zRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWFjdGlvbnMnKTtcbiAgICBjb25zdCBib3R0b21IdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWh1ZCcpO1xuICAgIGNvbnN0IGFjdGlvbnNSZWN0ID0gdWlWaXNpYmxlID8gYWN0aW9uc0VsPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSA6IHVuZGVmaW5lZDtcbiAgICBjb25zdCBib3R0b21SZWN0ID0gdWlWaXNpYmxlID8gYm90dG9tSHVkPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSA6IHVuZGVmaW5lZDtcblxuICAgIGlmIChoIDwgNTQwICYmIHcgPj0gNjIwKSB7XG4gICAgICAvLyBTaG9ydCBsYW5kc2NhcGUgcGhvbmU6IGJvdHRvbS1yaWdodCBDVEEgc2l0cyBvZmYgdG8gdGhlIHJpZ2h0IG9mIHRoZSBjZW50ZXJlZCBib2FyZFxuICAgICAgY29uc3QgbWluaW1hbEJvdHRvbSA9IDE0O1xuICAgICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3IC0gc2lkZVNhZmUgKiAyKTtcbiAgICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgaCAtIHRvcFNhZmUgLSBtaW5pbWFsQm90dG9tKTtcbiAgICAgIGNvbnN0IGVzdEJvYXJkVyA9XG4gICAgICAgIGNvbHMgPT09IDMgJiYgcm93cyA9PT0gM1xuICAgICAgICAgID8gTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgsIDU4MClcbiAgICAgICAgICA6ICgoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IGdhcFJhdGlvID0gMC4zNDtcbiAgICAgICAgICAgICAgY29uc3QgdW5pdFcgPSBjb2xzICsgKGNvbHMgLSAxKSAqIGdhcFJhdGlvO1xuICAgICAgICAgICAgICBjb25zdCB1bml0SCA9IHJvd3MgKyAocm93cyAtIDEpICogZ2FwUmF0aW87XG4gICAgICAgICAgICAgIGNvbnN0IHJvb20gPSBNYXRoLm1heCg2OCwgTWF0aC5taW4oYXZhaWxXIC8gdW5pdFcsIGF2YWlsSCAvIHVuaXRILCAxNjgpKTtcbiAgICAgICAgICAgICAgcmV0dXJuIHJvb20gKiB1bml0VztcbiAgICAgICAgICAgIH0pKCk7XG4gICAgICBjb25zdCBib2FyZFJpZ2h0ID0gKHcgKyBlc3RCb2FyZFcpIC8gMjtcbiAgICAgIGNvbnN0IGN0YUxlZnQgPSBhY3Rpb25zUmVjdCAmJiBhY3Rpb25zUmVjdC53aWR0aCA+IDAgPyBhY3Rpb25zUmVjdC5sZWZ0IDogdyAtIDE0MDtcbiAgICAgIGlmIChib2FyZFJpZ2h0IDw9IGN0YUxlZnQgLSAxNCkge1xuICAgICAgICBib3R0b21TYWZlID0gbWluaW1hbEJvdHRvbTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJvdHRvbVNhZmUgPVxuICAgICAgICAgIGFjdGlvbnNSZWN0ICYmIGFjdGlvbnNSZWN0LmhlaWdodCA+IDBcbiAgICAgICAgICAgID8gTWF0aC5tYXgoNTQsIGggLSBNYXRoLmZsb29yKGFjdGlvbnNSZWN0LnRvcCkgKyAxMClcbiAgICAgICAgICAgIDogNjA7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh1aVZpc2libGUpIHtcbiAgICAgIGNvbnN0IHJlZlRvcCA9XG4gICAgICAgIGJvdHRvbVJlY3QgJiYgYm90dG9tUmVjdC5oZWlnaHQgPiAwXG4gICAgICAgICAgPyBib3R0b21SZWN0LnRvcFxuICAgICAgICAgIDogYWN0aW9uc1JlY3QgJiYgYWN0aW9uc1JlY3QuaGVpZ2h0ID4gMFxuICAgICAgICAgICAgPyBhY3Rpb25zUmVjdC50b3BcbiAgICAgICAgICAgIDogaCAtIDYwO1xuICAgICAgYm90dG9tU2FmZSA9IE1hdGgubWF4KDYyLCBoIC0gTWF0aC5mbG9vcihyZWZUb3ApICsgMTApO1xuICAgIH1cblxuICAgIHJldHVybiB7IHRvcFNhZmUsIGJvdHRvbVNhZmUsIHNpZGVTYWZlIH07XG4gIH1cblxuICBwcml2YXRlIHJlbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlUm9vbXMgPSB0aGlzLmdldEFjdGl2ZVJvb21zKCk7XG4gICAgY29uc3QgYWN0aXZlUm9vbVNldCA9IG5ldyBTZXQ8Um9vbUlkPihhY3RpdmVSb29tcyk7XG5cbiAgICBsZXQgbWluQ29sID0gMjtcbiAgICBsZXQgbWF4Q29sID0gMDtcbiAgICBsZXQgbWluUm93ID0gMjtcbiAgICBsZXQgbWF4Um93ID0gMDtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIGFjdGl2ZVJvb21zKSB7XG4gICAgICBjb25zdCB7IHJvdywgY29sIH0gPSByb29tVG9HcmlkKGlkKTtcbiAgICAgIGlmIChjb2wgPCBtaW5Db2wpIG1pbkNvbCA9IGNvbDtcbiAgICAgIGlmIChjb2wgPiBtYXhDb2wpIG1heENvbCA9IGNvbDtcbiAgICAgIGlmIChyb3cgPCBtaW5Sb3cpIG1pblJvdyA9IHJvdztcbiAgICAgIGlmIChyb3cgPiBtYXhSb3cpIG1heFJvdyA9IHJvdztcbiAgICB9XG4gICAgY29uc3QgY29scyA9IE1hdGgubWF4KDEsIG1heENvbCAtIG1pbkNvbCArIDEpO1xuICAgIGNvbnN0IHJvd3MgPSBNYXRoLm1heCgxLCBtYXhSb3cgLSBtaW5Sb3cgKyAxKTtcblxuICAgIGNvbnN0IHsgdG9wU2FmZSwgYm90dG9tU2FmZSwgc2lkZVNhZmUgfSA9IHRoaXMuZ2V0U2FmZUluc2V0cyh3LCBoLCBjb2xzLCByb3dzKTtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgdyAtIHNpZGVTYWZlICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTUwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3QgZ2FwUmF0aW8gPSAwLjM0O1xuICAgIGNvbnN0IHVuaXRXID0gY29scyArIChjb2xzIC0gMSkgKiBnYXBSYXRpbztcbiAgICBjb25zdCB1bml0SCA9IHJvd3MgKyAocm93cyAtIDEpICogZ2FwUmF0aW87XG5cbiAgICBpZiAoYWN0aXZlUm9vbXMubGVuZ3RoID09PSBBTExfUk9PTVMubGVuZ3RoKSB7XG4gICAgICBjb25zdCBib2FyZFNpemUgPSBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCwgNTgwKTtcbiAgICAgIHRoaXMucm9vbVNpemUgPSBib2FyZFNpemUgKiAwLjI3MjtcbiAgICAgIHRoaXMucm9hZEdhcCA9IChib2FyZFNpemUgLSB0aGlzLnJvb21TaXplICogMykgLyAyO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtYXhSb29tID0gTWF0aC5taW4oYXZhaWxXIC8gdW5pdFcsIGF2YWlsSCAvIHVuaXRILCAxNjgpO1xuICAgICAgdGhpcy5yb29tU2l6ZSA9IE1hdGgubWF4KDY4LCBtYXhSb29tKTtcbiAgICAgIHRoaXMucm9hZEdhcCA9IHRoaXMucm9vbVNpemUgKiBnYXBSYXRpbztcbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbFcgPSBjb2xzICogdGhpcy5yb29tU2l6ZSArIChjb2xzIC0gMSkgKiB0aGlzLnJvYWRHYXA7XG4gICAgY29uc3QgdG90YWxIID0gcm93cyAqIHRoaXMucm9vbVNpemUgKyAocm93cyAtIDEpICogdGhpcy5yb2FkR2FwO1xuICAgIGNvbnN0IGJvYXJkTGVmdCA9ICh3IC0gdG90YWxXKSAvIDI7XG4gICAgY29uc3QgYm9hcmRUb3AgPSB0b3BTYWZlICsgKGF2YWlsSCAtIHRvdGFsSCkgLyAyO1xuXG4gICAgdGhpcy5yb29tQm91bmRzLmNsZWFyKCk7XG4gICAgY29uc3QgY2hpcFBhZCA9IE1hdGgubWF4KDQsIE1hdGgucm91bmQodGhpcy5yb29tU2l6ZSAqIDAuMDQ1KSk7XG4gICAgZm9yIChjb25zdCBpZCBvZiBBTExfUk9PTVMpIHtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMucm9vbUxhYmVscy5nZXQoaWQpO1xuICAgICAgaWYgKCFhY3RpdmVSb29tU2V0LmhhcyhpZCkpIHtcbiAgICAgICAgaWYgKGxibCkgbGJsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHsgcm93LCBjb2wgfSA9IHJvb21Ub0dyaWQoaWQpO1xuICAgICAgY29uc3QgbGVmdCA9IGJvYXJkTGVmdCArIChjb2wgLSBtaW5Db2wpICogKHRoaXMucm9vbVNpemUgKyB0aGlzLnJvYWRHYXApO1xuICAgICAgY29uc3QgdG9wID0gYm9hcmRUb3AgKyAocm93IC0gbWluUm93KSAqICh0aGlzLnJvb21TaXplICsgdGhpcy5yb2FkR2FwKTtcbiAgICAgIGNvbnN0IGN4ID0gbGVmdCArIHRoaXMucm9vbVNpemUgLyAyO1xuICAgICAgY29uc3QgY3kgPSB0b3AgKyB0aGlzLnJvb21TaXplIC8gMjtcbiAgICAgIHRoaXMucm9vbUJvdW5kcy5zZXQoaWQsIHsgaWQsIGN4LCBjeSwgbGVmdCwgdG9wLCBzaXplOiB0aGlzLnJvb21TaXplIH0pO1xuXG4gICAgICBpZiAobGJsKSB7XG4gICAgICAgIGNvbnN0IGNoaXBTaXplID0gTWF0aC5tYXgoMjAsIHRoaXMucm9vbVNpemUgKiAwLjE3NSk7XG4gICAgICAgIGNvbnN0IGZvbnRQeCA9IE1hdGgubWF4KDEyLCBNYXRoLnJvdW5kKHRoaXMucm9vbVNpemUgKiAwLjEyNSkpO1xuICAgICAgICBsYmwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgbGJsLnNldEZvbnRTaXplKGZvbnRQeCk7XG4gICAgICAgIGxibC5zZXRQb3NpdGlvbihsZWZ0ICsgY2hpcFBhZCArIGNoaXBTaXplIC8gMiwgdG9wICsgY2hpcFBhZCArIGNoaXBTaXplIC8gMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yb2FkQm91bmRzLmNsZWFyKCk7XG4gICAgY29uc3QgbWluSGl0ID0gNDQ7XG4gICAgZm9yIChjb25zdCBbYSwgYl0gb2YgQUxMX1JPQURTKSB7XG4gICAgICBjb25zdCBrZXkgPSByb2FkS2V5KGEsIGIpO1xuICAgICAgY29uc3Qgem9uZSA9IHRoaXMucm9hZFpvbmVzLmdldChrZXkpO1xuICAgICAgaWYgKCFhY3RpdmVSb29tU2V0LmhhcyhhKSB8fCAhYWN0aXZlUm9vbVNldC5oYXMoYikpIHtcbiAgICAgICAgaWYgKHpvbmUpIHpvbmUuc2V0VmlzaWJsZShmYWxzZSkuZGlzYWJsZUludGVyYWN0aXZlKCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcmEgPSB0aGlzLnJvb21Cb3VuZHMuZ2V0KGEpITtcbiAgICAgIGNvbnN0IHJiID0gdGhpcy5yb29tQm91bmRzLmdldChiKSE7XG4gICAgICBjb25zdCBob3Jpem9udGFsID0gTWF0aC5hYnMocmEuY3kgLSByYi5jeSkgPCAxO1xuXG4gICAgICBjb25zdCB4MSA9IGhvcml6b250YWwgPyByYS5jeCArIHRoaXMucm9vbVNpemUgLyAyIDogcmEuY3g7XG4gICAgICBjb25zdCB5MSA9IGhvcml6b250YWwgPyByYS5jeSA6IHJhLmN5ICsgdGhpcy5yb29tU2l6ZSAvIDI7XG4gICAgICBjb25zdCB4MiA9IGhvcml6b250YWwgPyByYi5jeCAtIHRoaXMucm9vbVNpemUgLyAyIDogcmIuY3g7XG4gICAgICBjb25zdCB5MiA9IGhvcml6b250YWwgPyByYi5jeSA6IHJiLmN5IC0gdGhpcy5yb29tU2l6ZSAvIDI7XG4gICAgICBjb25zdCBjeCA9ICh4MSArIHgyKSAvIDI7XG4gICAgICBjb25zdCBjeSA9ICh5MSArIHkyKSAvIDI7XG5cbiAgICAgIGNvbnN0IGhpdFcgPSBob3Jpem9udGFsXG4gICAgICAgID8gTWF0aC5tYXgobWluSGl0LCB0aGlzLnJvYWRHYXAgKyAxMilcbiAgICAgICAgOiBNYXRoLm1heChtaW5IaXQsIHRoaXMucm9vbVNpemUgKiAwLjU4KTtcbiAgICAgIGNvbnN0IGhpdEggPSBob3Jpem9udGFsXG4gICAgICAgID8gTWF0aC5tYXgobWluSGl0LCB0aGlzLnJvb21TaXplICogMC41OClcbiAgICAgICAgOiBNYXRoLm1heChtaW5IaXQsIHRoaXMucm9hZEdhcCArIDEyKTtcblxuICAgICAgdGhpcy5yb2FkQm91bmRzLnNldChrZXksIHtcbiAgICAgICAga2V5LFxuICAgICAgICBhLFxuICAgICAgICBiLFxuICAgICAgICB4MSxcbiAgICAgICAgeTEsXG4gICAgICAgIHgyLFxuICAgICAgICB5MixcbiAgICAgICAgY3gsXG4gICAgICAgIGN5LFxuICAgICAgICBob3Jpem9udGFsLFxuICAgICAgICBoaXRXLFxuICAgICAgICBoaXRILFxuICAgICAgfSk7XG5cbiAgICAgIGlmICh6b25lKSB7XG4gICAgICAgIHpvbmUuc2V0VmlzaWJsZSh0cnVlKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIHpvbmUuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTaXplKGhpdFcsIGhpdEgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZENoYXJhY3RlclZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy5jaGFyVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgdmlzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY2hhclZpc3VhbHMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgY2ggb2YgdGhpcy5wdXp6bGVTdGF0ZS5jaGFyYWN0ZXJzKSB7XG4gICAgICB0aGlzLmNyZWF0ZUNoYXJWaXN1YWwoY2gpO1xuICAgIH1cbiAgICB0aGlzLmxheW91dENoYXJhY3RlcnNJbnN0YW50KCk7XG4gIH1cblxuICBwcml2YXRlIGdldFZpc2libGVUcmFwcygpOiBSZWFkb25seVNldDxSb2FkS2V5PiB7XG4gICAgcmV0dXJuIHRoaXMudmlzdWFsVHJhcHNPdmVycmlkZSA/PyB0aGlzLnB1enpsZVN0YXRlLnRyYXBzO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDaGFyVGV4dHVyZUFuZEZyYW1lKGNoOiBDaGFyYWN0ZXJTdGF0ZSwgdmFyaWFudEluZGV4OiBudW1iZXIpOiB7IGtleTogc3RyaW5nOyBmcmFtZTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGRlZmVycmVkID0gdGhpcy5kZWZlcnJlZENvbnZlcnNpb25WaXN1YWxzLmdldChjaC5pZCk7XG4gICAgaWYgKGRlZmVycmVkKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBrZXk6IGRlZmVycmVkLndhc0FsZXJ0ZWQgPyAnaHVtYW5zX2FsZXJ0JyA6ICdodW1hbnNfcGFzdGVsJyxcbiAgICAgICAgZnJhbWU6IHZhcmlhbnRJbmRleCAlIDQsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAoY2gua2luZCA9PT0gJ2FsaWVuJykge1xuICAgICAgcmV0dXJuIHsga2V5OiAnYWxpZW5zJywgZnJhbWU6IHZhcmlhbnRJbmRleCAlIDQgfTtcbiAgICB9XG4gICAgaWYgKGNoLmFsZXJ0ZWQpIHtcbiAgICAgIHJldHVybiB7IGtleTogJ2h1bWFuc19hbGVydCcsIGZyYW1lOiB2YXJpYW50SW5kZXggJSA0IH07XG4gICAgfVxuICAgIHJldHVybiB7IGtleTogJ2h1bWFuc19wYXN0ZWwnLCBmcmFtZTogdmFyaWFudEluZGV4ICUgNCB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDaGFyVmlzdWFsKGNoOiBDaGFyYWN0ZXJTdGF0ZSk6IENoYXJWaXN1YWwge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHZhcmlhbnRJbmRleCA9IGhhc2hWYXJpYW50SW5kZXgoY2guaWQpO1xuICAgIGNvbnN0IHsga2V5OiB0ZXhLZXksIGZyYW1lIH0gPSB0aGlzLmdldENoYXJUZXh0dXJlQW5kRnJhbWUoY2gsIHZhcmlhbnRJbmRleCk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBTb2Z0IGdyb3VuZGVkIG92YWwgc2hhZG93IGJlbmVhdGggY2hhcmFjdGVyXG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAxOCwgMzYsIDEyLCAweDA2MDQxOCwgMC40NSk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGV4S2V5LCBmcmFtZSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIEFsZXJ0ZWQgJyEnIGJhZGdlXG4gICAgY29uc3QgYWxlcnRCZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDEwLjUsIDB4ZmYzYjdmLCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjk2KTtcbiAgICBjb25zdCBhbGVydFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRElTUExBWV9GT05UX1NUQUNLLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihkcHIpO1xuICAgIGNvbnN0IGFsZXJ0QmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCwgW2FsZXJ0QmcsIGFsZXJ0VHh0XSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBUYXJnZXQgcm9vbSBzcGVlY2ggYnViYmxlIGZvciBodW1hbnNcbiAgICBjb25zdCBidWJibGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYnViYmxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBESVNQTEFZX0ZPTlRfU1RBQ0ssXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKGRwcik7XG4gICAgY29uc3QgYnViYmxlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDAsIFtidWJibGVCZywgYnViYmxlVGV4dF0pLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGJ1YmJsZS5zZXREYXRhKCdiZycsIGJ1YmJsZUJnKTtcblxuICAgIC8vIEhvdmVyLW9ubHkgYWN0aW9uIG9yZGVyIGJhZGdlIGZvciBhbGllbnNcbiAgICBjb25zdCBvcmRlckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBvcmRlckJnLmZpbGxTdHlsZSgweDEzMGUzNCwgMC45Nik7XG4gICAgb3JkZXJCZy5maWxsUm91bmRlZFJlY3QoLTI2LCAtMTIsIDUyLCAyMywgMTApO1xuICAgIG9yZGVyQmcubGluZVN0eWxlKDIsIDB4ZmZlMDQ3LCAxKTtcbiAgICBvcmRlckJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNiwgLTEyLCA1MiwgMjMsIDEwKTtcbiAgICBjb25zdCBvcmRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTAuNSwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9TVEFDSyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA0NycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKGRwcik7XG4gICAgY29uc3Qgb3JkZXJCYWRnZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwLCBbb3JkZXJCZywgb3JkZXJUZXh0XSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBSZXN1bHQgcGhhc2Ugc3RhdHVzIHRhZyAoJ1x1NEZCNVx1NzU2NVx1NEUyRCcgLyAnXHU4QTk1XHU3NTFGXHU0RTJEJykgXHUyMDE0IHN0cmljdGx5IGhpZGRlbiB1bmxlc3MgUmVzdWx0IFBoYXNlIGFjdGl2ZSBvbiB0aGlzIGNoYXJcbiAgICBjb25zdCBzdGF0dXNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3Qgc3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX1NUQUNLLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oZHByKTtcbiAgICBjb25zdCBzdGF0dXNUYWcgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCwgW3N0YXR1c0JnLCBzdGF0dXNUZXh0XSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgc3RhdHVzVGFnLnNldERhdGEoJ2JnJywgc3RhdHVzQmcpO1xuXG4gICAgY29udGFpbmVyLmFkZChbc2hhZG93LCBzcHJpdGUsIGJ1YmJsZSwgYWxlcnRCYWRnZSwgb3JkZXJCYWRnZSwgc3RhdHVzVGFnXSk7XG5cbiAgICBzcHJpdGUuc2V0SW50ZXJhY3RpdmUoe1xuICAgICAgdXNlSGFuZEN1cnNvcjogdHJ1ZSxcbiAgICAgIGhpdEFyZWE6IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTE2LCAtMTYsIDI4OCwgMjg4KSxcbiAgICAgIGhpdEFyZWFDYWxsYmFjazogUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zLFxuICAgIH0pO1xuXG4gICAgc3ByaXRlLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmhvb2tzLmlzUnVsZXNPcGVuKCkpIHJldHVybjtcbiAgICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IGNoLmlkO1xuICAgICAgdGhpcy5yZWZyZXNoQ2hhcmFjdGVySW5kaWNhdG9ycygpO1xuICAgICAgdGhpcy5yZWRyYXdSb3V0ZXMoKTtcbiAgICAgIHRoaXMudXBkYXRlQWxlcnRIb3ZlclRvb2x0aXAoKTtcbiAgICB9KTtcblxuICAgIHNwcml0ZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmhvdmVyZWRDaGFySWQgPT09IGNoLmlkKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVmcmVzaENoYXJhY3RlckluZGljYXRvcnMoKTtcbiAgICAgICAgdGhpcy5yZWRyYXdSb3V0ZXMoKTtcbiAgICAgICAgdGhpcy51cGRhdGVBbGVydEhvdmVyVG9vbHRpcCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuaG9va3MuaXNSdWxlc09wZW4oKSkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMucHV6emxlU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wdXp6bGVTdGF0ZS5waGFzZSAhPT0gJ3RoaW5raW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgICBjb25zdCBsaXZlQ2hhciA9IHRoaXMucHV6emxlU3RhdGUuY2hhcmFjdGVycy5maW5kKChjKSA9PiBjLmlkID09PSBjaC5pZCk7XG4gICAgICBpZiAoIWxpdmVDaGFyKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGNvbnRyb2xsYWJsZUtpbmQgPSBnZXRDb250cm9sbGFibGVLaW5kKHRoaXMucHV6emxlU3RhdGUubW9kZSk7XG4gICAgICBjb25zdCBhbGxvd0RyYWdJbk1vZGUgPVxuICAgICAgICB0aGlzLnB1enpsZVN0YXRlLm1vZGUgPT09ICd0dXRvcmlhbCdcbiAgICAgICAgICA/IEJvb2xlYW4odGhpcy5wdXp6bGVTdGF0ZS50dXRvcmlhbD8uYWxsb3dBbGllbkRyYWcgJiYgIXRoaXMucHV6emxlU3RhdGUudHV0b3JpYWw/LnN0ZXBDb21wbGV0ZWQpXG4gICAgICAgICAgOiBjb250cm9sbGFibGVLaW5kICE9PSBudWxsO1xuXG4gICAgICBpZiAoYWxsb3dEcmFnSW5Nb2RlICYmIGNvbnRyb2xsYWJsZUtpbmQgIT09IG51bGwgJiYgbGl2ZUNoYXIua2luZCA9PT0gY29udHJvbGxhYmxlS2luZCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQWxpZW5JZCA9IGxpdmVDaGFyLmlkO1xuICAgICAgICB0aGlzLmhvdmVyZWRDaGFySWQgPSBsaXZlQ2hhci5pZDtcbiAgICAgICAgdGhpcy5yZWZyZXNoQ2hhcmFjdGVySW5kaWNhdG9ycygpO1xuICAgICAgICB0aGlzLnJlZHJhd1JvdXRlcygpO1xuXG4gICAgICAgIGNvbnN0IGFscmVhZHlSZWRpcmVjdGVkID0gbGl2ZUNoYXIucmVkaXJlY3RlZFRoaXNUdXJuO1xuICAgICAgICBpZiAodGhpcy5wdXp6bGVTdGF0ZS5vcGVyYXRpb25zVXNlZCA+PSB0aGlzLnB1enpsZVN0YXRlLm1heE9wZXJhdGlvbnMgJiYgIWFscmVhZHlSZWRpcmVjdGVkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib25rJyk7XG4gICAgICAgICAgdGhpcy5ob29rcy5vblRvYXN0KGBcdTY0Q0RcdTRGNUNcdTU2REVcdTY1NzBcdTMwNENcdTRFMEFcdTk2NTBcdUZGMDgke3RoaXMucHV6emxlU3RhdGUubWF4T3BlcmF0aW9uc31cdTU2REVcdUZGMDlcdTMwNjdcdTMwNTlgKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLnN0YXJ0QWxpZW5EcmFnKGxpdmVDaGFyLCBwb2ludGVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFRvdWNoLWZyaWVuZGx5IGluc3BlY3Rpb24gZm9yIG5vbi1jb250cm9sbGFibGUgY2hhcmFjdGVyc1xuICAgICAgICB0aGlzLmhvdmVyZWRDaGFySWQgPSBsaXZlQ2hhci5pZDtcbiAgICAgICAgdGhpcy5yZWZyZXNoQ2hhcmFjdGVySW5kaWNhdG9ycygpO1xuICAgICAgICB0aGlzLnJlZHJhd1JvdXRlcygpO1xuICAgICAgICB0aGlzLnVwZGF0ZUFsZXJ0SG92ZXJUb29sdGlwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCB2aXM6IENoYXJWaXN1YWwgPSB7XG4gICAgICBpZDogY2guaWQsXG4gICAgICB2YXJpYW50SW5kZXgsXG4gICAgICBjb250YWluZXIsXG4gICAgICBzaGFkb3csXG4gICAgICBzcHJpdGUsXG4gICAgICBhbGVydEJhZGdlLFxuICAgICAgYnViYmxlLFxuICAgICAgYnViYmxlVGV4dCxcbiAgICAgIG9yZGVyQmFkZ2UsXG4gICAgICBvcmRlclRleHQsXG4gICAgICBzdGF0dXNUYWcsXG4gICAgICBzdGF0dXNUZXh0LFxuICAgICAgYmFzZVNjYWxlOiAwLjI1LFxuICAgICAgc2xvdFg6IDAsXG4gICAgICBzbG90WTogMCxcbiAgICAgIGJvYlBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBpc0FuaW1hdGluZzogZmFsc2UsXG4gICAgfTtcblxuICAgIHRoaXMuY2hhclZpc3VhbHMuc2V0KGNoLmlkLCB2aXMpO1xuICAgIHJldHVybiB2aXM7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVSb29tU2xvdChcbiAgICByb29tSWQ6IFJvb21JZCxcbiAgICBpbmRleEluUm9vbTogbnVtYmVyLFxuICAgIHRvdGFsSW5Sb29tOiBudW1iZXIsXG4gICk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNjYWxlOiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmIgPSB0aGlzLnJvb21Cb3VuZHMuZ2V0KHJvb21JZCkhO1xuICAgIGNvbnN0IGJhc2VZID0gcmIuY3kgKyB0aGlzLnJvb21TaXplICogMC4wODtcbiAgICBjb25zdCBzID0gdGhpcy5yb29tU2l6ZTtcblxuICAgIC8vIFJlbGF0aXZlIHNjYWxlIHZzIDI1NnB4IHNwcml0ZVxuICAgIGxldCB0YXJnZXRQeCA9IHMgKiAwLjQ5O1xuICAgIGxldCBkeCA9IDA7XG4gICAgbGV0IGR5ID0gMDtcblxuICAgIGlmICh0b3RhbEluUm9vbSA9PT0gMSkge1xuICAgICAgdGFyZ2V0UHggPSBzICogMC40OTtcbiAgICAgIGR4ID0gMDtcbiAgICAgIGR5ID0gMDtcbiAgICB9IGVsc2UgaWYgKHRvdGFsSW5Sb29tID09PSAyKSB7XG4gICAgICB0YXJnZXRQeCA9IHMgKiAwLjM4O1xuICAgICAgZHggPSAoaW5kZXhJblJvb20gPT09IDAgPyAtMSA6IDEpICogcyAqIDAuMjE7XG4gICAgICBkeSA9IDA7XG4gICAgfSBlbHNlIGlmICh0b3RhbEluUm9vbSA9PT0gMykge1xuICAgICAgdGFyZ2V0UHggPSBzICogMC4zMjtcbiAgICAgIGlmIChpbmRleEluUm9vbSA9PT0gMCkge1xuICAgICAgICBkeCA9IC1zICogMC4yMTtcbiAgICAgICAgZHkgPSAtcyAqIDAuMTE7XG4gICAgICB9IGVsc2UgaWYgKGluZGV4SW5Sb29tID09PSAxKSB7XG4gICAgICAgIGR4ID0gcyAqIDAuMjE7XG4gICAgICAgIGR5ID0gLXMgKiAwLjExO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHggPSAwO1xuICAgICAgICBkeSA9IHMgKiAwLjE4O1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodG90YWxJblJvb20gPT09IDQpIHtcbiAgICAgIHRhcmdldFB4ID0gcyAqIDAuMjg7XG4gICAgICBjb25zdCBjb2wgPSBpbmRleEluUm9vbSAlIDI7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGluZGV4SW5Sb29tIC8gMik7XG4gICAgICBkeCA9IChjb2wgPT09IDAgPyAtMSA6IDEpICogcyAqIDAuMjtcbiAgICAgIGR5ID0gKHJvdyA9PT0gMCA/IC0xIDogMSkgKiBzICogMC4xNjtcbiAgICB9IGVsc2Uge1xuICAgICAgdGFyZ2V0UHggPSBzICogMC4yMztcbiAgICAgIGNvbnN0IGNvbHMgPSAzO1xuICAgICAgY29uc3QgY29sID0gaW5kZXhJblJvb20gJSBjb2xzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpbmRleEluUm9vbSAvIGNvbHMpO1xuICAgICAgZHggPSAoY29sIC0gMSkgKiBzICogMC4yNjtcbiAgICAgIGR5ID0gKHJvdyAtIDAuNSkgKiBzICogMC4yNTtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgeDogcmIuY3ggKyBkeCxcbiAgICAgIHk6IGJhc2VZICsgZHksXG4gICAgICBzY2FsZTogdGFyZ2V0UHggLyAyNTYsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q2hhcmFjdGVyc0luc3RhbnQoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByb29tIG9mIEFMTF9ST09NUykge1xuICAgICAgY29uc3QgY2hhcnMgPSB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnMuZmlsdGVyKFxuICAgICAgICAoYykgPT4gYy5yb29tID09PSByb29tICYmICF0aGlzLmRlZmVycmVkQmlydGhDaGFySWRzLmhhcyhjLmlkKSxcbiAgICAgICk7XG4gICAgICBjaGFycy5mb3JFYWNoKChjaCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHZpcyA9IHRoaXMuY2hhclZpc3VhbHMuZ2V0KGNoLmlkKTtcbiAgICAgICAgaWYgKCF2aXMpIHJldHVybjtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuY29tcHV0ZVJvb21TbG90KHJvb20sIGlkeCwgY2hhcnMubGVuZ3RoKTtcbiAgICAgICAgdmlzLnNsb3RYID0gc2xvdC54O1xuICAgICAgICB2aXMuc2xvdFkgPSBzbG90Lnk7XG4gICAgICAgIHZpcy5iYXNlU2NhbGUgPSBzbG90LnNjYWxlO1xuICAgICAgICB2aXMuaXNBbmltYXRpbmcgPSBmYWxzZTtcbiAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSk7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUoc2xvdC5zY2FsZSkuc2V0UG9zaXRpb24oMCwgMCkuc2V0QW5nbGUoMCk7XG4gICAgICAgIHZpcy5zaGFkb3cuc2V0UG9zaXRpb24oMCwgc2xvdC5zY2FsZSAqIDEwOCkuc2V0U2NhbGUoc2xvdC5zY2FsZSAqIDMuMSwgc2xvdC5zY2FsZSAqIDIuNyk7XG5cbiAgICAgICAgdGhpcy51cGRhdGVWaXN1YWxBdHRhY2htZW50cyh2aXMsIGNoLCBjaGFycy5sZW5ndGgpO1xuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaENoYXJhY3RlckluZGljYXRvcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVmlzdWFsQXR0YWNobWVudHModmlzOiBDaGFyVmlzdWFsLCBjaDogQ2hhcmFjdGVyU3RhdGUsIHRvdGFsSW5Sb29tID0gMSk6IHZvaWQge1xuICAgIGNvbnN0IHsga2V5OiB0ZXhLZXksIGZyYW1lIH0gPSB0aGlzLmdldENoYXJUZXh0dXJlQW5kRnJhbWUoY2gsIHZpcy52YXJpYW50SW5kZXgpO1xuICAgIGlmICh2aXMuc3ByaXRlLnRleHR1cmUua2V5ICE9PSB0ZXhLZXkgfHwgTnVtYmVyKHZpcy5zcHJpdGUuZnJhbWUubmFtZSkgIT09IGZyYW1lKSB7XG4gICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUodGV4S2V5LCBmcmFtZSk7XG4gICAgfVxuXG4gICAgY29uc3QgciA9IE1hdGgubWF4KDE2LCB2aXMuYmFzZVNjYWxlICogMTE2KTtcbiAgICBjb25zdCB1aVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5yb29tU2l6ZSAvIDEyMCwgMC43MiwgMS4wMik7XG4gICAgY29uc3QgY3Jvd2RTY2FsZSA9IHRvdGFsSW5Sb29tID49IDMgPyAwLjc4IDogdG90YWxJblJvb20gPT09IDIgPyAwLjg4IDogMS4wO1xuICAgIHZpcy5hbGVydEJhZGdlLnNldFNjYWxlKHVpU2NhbGUgKiBjcm93ZFNjYWxlKS5zZXRQb3NpdGlvbigtciAqIDAuOSwgLXIgKiAwLjg2KTtcbiAgICB2aXMuYnViYmxlLnNldFNjYWxlKHVpU2NhbGUgKiBjcm93ZFNjYWxlKS5zZXRQb3NpdGlvbihyICogMC44OCwgLXIgKiAwLjkyKTtcbiAgICBjb25zdCBoYXNBbGllbkJ1YmJsZSA9IGNoLmtpbmQgPT09ICdhbGllbicgJiYgY2gudGFyZ2V0Um9vbSAhPT0gbnVsbDtcbiAgICB2aXMub3JkZXJCYWRnZVxuICAgICAgLnNldFNjYWxlKHVpU2NhbGUgKiBjcm93ZFNjYWxlKVxuICAgICAgLnNldFBvc2l0aW9uKGhhc0FsaWVuQnViYmxlID8gLXIgKiAwLjgyIDogMCwgaGFzQWxpZW5CdWJibGUgPyAtciAqIDEuMjQgOiAtciAqIDEuMjQpO1xuICAgIHZpcy5zdGF0dXNUYWcuc2V0U2NhbGUodWlTY2FsZSkuc2V0UG9zaXRpb24oMCwgciAqIDAuOTIpO1xuXG4gICAgaWYgKGNoLmtpbmQgPT09ICdhbGllbicpIHtcbiAgICAgIHZpcy5vcmRlclRleHQuc2V0VGV4dChgXHU5ODA2OiR7Y2guYWxpZW5PcmRlcn1gKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRlc3RpbmF0aW9uQnViYmxlKFxuICAgIHZpczogQ2hhclZpc3VhbCxcbiAgICBjaDogQ2hhcmFjdGVyU3RhdGUsXG4gICAgZGVzdFJvb206IFJvb21JZCxcbiAgICBpc0JyZWVkaW5nOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBiZyA9IHZpcy5idWJibGUuZ2V0RGF0YSgnYmcnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgYmcuY2xlYXIoKTtcblxuICAgIGlmIChjaC5raW5kID09PSAnYWxpZW4nKSB7XG4gICAgICBjb25zdCBib3JkZXJDb2wgPSAweDVjZmYyZTtcbiAgICAgIGNvbnN0IGFycm93Q29sID0gMHhjOGZmNGQ7XG5cbiAgICAgIC8vIFNvZnQgbmVvbi1ncmVlbiBvdXRlciBnbG93XG4gICAgICBiZy5maWxsU3R5bGUoYm9yZGVyQ29sLCAwLjIyKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMjYsIC0xNSwgNTIsIDMwLCAxMSk7XG5cbiAgICAgIC8vIENyaXNwIGRhcmsgZW1lcmFsZC1pbmRpZ28gaW50ZXJpb3JcbiAgICAgIGJnLmZpbGxTdHlsZSgweDBkMjYxYywgMC45Nyk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLTIzLCAtMTIsIDQ2LCAyNCwgOSk7XG4gICAgICBiZy5saW5lU3R5bGUoMiwgYm9yZGVyQ29sLCAxKTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yMywgLTEyLCA0NiwgMjQsIDkpO1xuXG4gICAgICAvLyBTcGVlY2ggdGFpbCBwb2ludGluZyB0b3dhcmQgdGhlIGFsaWVuXG4gICAgICBiZy5maWxsU3R5bGUoMHgwZDI2MWMsIDAuOTcpO1xuICAgICAgYmcuZmlsbFRyaWFuZ2xlKC0xMSwgMTEsIC0xNywgMTcsIC00LCAxMSk7XG4gICAgICBiZy5saW5lU3R5bGUoMS44LCBib3JkZXJDb2wsIDEpO1xuICAgICAgYmcubGluZUJldHdlZW4oLTExLCAxMSwgLTE3LCAxNyk7XG4gICAgICBiZy5saW5lQmV0d2VlbigtMTcsIDE3LCAtNCwgMTEpO1xuXG4gICAgICAvLyBMaW1lLWdvbGQgcmlnaHQgYXJyb3cgXCJcdTIxOTJcIlxuICAgICAgYmcubGluZVN0eWxlKDIuNCwgYXJyb3dDb2wsIDEpO1xuICAgICAgYmcubGluZUJldHdlZW4oLTE2LCAwLCAtNi41LCAwKTtcbiAgICAgIGJnLmZpbGxTdHlsZShhcnJvd0NvbCwgMSk7XG4gICAgICBiZy5maWxsVHJpYW5nbGUoLTMsIDAsIC04LjUsIC00LjUsIC04LjUsIDQuNSk7XG5cbiAgICAgIC8vIE1pbmkgcm9vbS1jaGlwIGZyYW1lIGFyb3VuZCBkZXN0aW5hdGlvbiBudW1iZXJcbiAgICAgIGJnLmZpbGxTdHlsZSgweDE2M2QyYiwgMC45OCk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoMCwgLTksIDE5LCAxOCwgNSk7XG4gICAgICBiZy5saW5lU3R5bGUoMS40LCBib3JkZXJDb2wsIDAuOSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAtOSwgMTksIDE4LCA1KTtcblxuICAgICAgdmlzLmJ1YmJsZVRleHQuc2V0UG9zaXRpb24oOS41LCAwKTtcbiAgICAgIHZpcy5idWJibGVUZXh0LnNldEZvbnRTaXplKDEzKTtcbiAgICAgIHZpcy5idWJibGVUZXh0LnNldFRleHQoU3RyaW5nKGRlc3RSb29tKSk7XG4gICAgICB2aXMuYnViYmxlVGV4dC5zZXRDb2xvcignI2Q4ZmZiYScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChpc0JyZWVkaW5nKSB7XG4gICAgICAvLyBCcmVlZGluZyBoaWdobGlnaHQ6IHdhcm0gdml2aWQgZ29sZCArIG1hZ2VudGEgZ2xvdyBzbyBwYWlyaW5nIGh1bWFucyBzdGFuZCBvdXQgaW1tZWRpYXRlbHlcbiAgICAgIGJnLmZpbGxTdHlsZSgweGZmNTVjYywgMC4yNik7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLTI4LCAtMTcsIDU2LCAzNCwgMTMpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4ZmZkMTY2LCAwLjI0KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMjUsIC0xNCwgNTAsIDI4LCAxMCk7XG5cbiAgICAgIC8vIFJpY2ggZGFyayBwbHVtIGludGVyaW9yIHdpdGggdml2aWQgZ29sZCBib3JkZXJcbiAgICAgIGJnLmZpbGxTdHlsZSgweDI0MGMzNiwgMC45OCk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLTIzLCAtMTIsIDQ2LCAyNCwgOSk7XG4gICAgICBiZy5saW5lU3R5bGUoMi4yLCAweGZmZDE2NiwgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMjMsIC0xMiwgNDYsIDI0LCA5KTtcblxuICAgICAgLy8gU3BlZWNoIHRhaWxcbiAgICAgIGJnLmZpbGxTdHlsZSgweDI0MGMzNiwgMC45OCk7XG4gICAgICBiZy5maWxsVHJpYW5nbGUoLTExLCAxMSwgLTE3LCAxNywgLTQsIDExKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgxLjgsIDB4ZmZkMTY2LCAxKTtcbiAgICAgIGJnLmxpbmVCZXR3ZWVuKC0xMSwgMTEsIC0xNywgMTcpO1xuICAgICAgYmcubGluZUJldHdlZW4oLTE3LCAxNywgLTQsIDExKTtcblxuICAgICAgLy8gVml2aWQgbWFnZW50YS1waW5rIHJpZ2h0IGFycm93IFwiXHUyMTkyXCJcbiAgICAgIGJnLmxpbmVTdHlsZSgyLjQsIDB4ZmY2NmRkLCAxKTtcbiAgICAgIGJnLmxpbmVCZXR3ZWVuKC0xNiwgMCwgLTYuNSwgMCk7XG4gICAgICBiZy5maWxsU3R5bGUoMHhmZjY2ZGQsIDEpO1xuICAgICAgYmcuZmlsbFRyaWFuZ2xlKC0zLCAwLCAtOC41LCAtNC41LCAtOC41LCA0LjUpO1xuXG4gICAgICAvLyBIaWdobGlnaHRlZCBtYWdlbnRhLXBsdW0gcm9vbS1jaGlwIHdpdGggYnJpZ2h0IGdvbGQgYm9yZGVyICYgdml2aWQgZ29sZCBudW1iZXJcbiAgICAgIGJnLmZpbGxTdHlsZSgweDVhMTQ0ZCwgMC45OSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoMCwgLTksIDE5LCAxOCwgNSk7XG4gICAgICBiZy5saW5lU3R5bGUoMS42LCAweGZmZTA0NywgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAtOSwgMTksIDE4LCA1KTtcblxuICAgICAgLy8gVGlueSBjcmlzcCA0LXBvaW50IHNwYXJrbGUgYXQgdG9wLXJpZ2h0IGNvcm5lciBvZiB0aGUgYnViYmxlIHRvIHJlaW5mb3JjZSBicmVlZGluZyBjdWVcbiAgICAgIHRoaXMuZHJhd1N0YXIoYmcsIDIxLCAtMTEsIDQsIDQuOCwgMS44LCAweGZmNjZkZCwgMHhmZmU4NGQpO1xuXG4gICAgICB2aXMuYnViYmxlVGV4dC5zZXRQb3NpdGlvbig5LjUsIDApO1xuICAgICAgdmlzLmJ1YmJsZVRleHQuc2V0Rm9udFNpemUoMTMpO1xuICAgICAgdmlzLmJ1YmJsZVRleHQuc2V0VGV4dChTdHJpbmcoZGVzdFJvb20pKTtcbiAgICAgIHZpcy5idWJibGVUZXh0LnNldENvbG9yKCcjZmZlODRkJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgYm9yZGVyQ29sID0gY2guYWxlcnRlZCA/IDB4ZmY0ZDhkIDogMHg1Y2YyZTg7XG4gICAgY29uc3QgYXJyb3dDb2wgPSBjaC5hbGVydGVkID8gMHhmZmQxNjYgOiAweGZmZTA0NztcblxuICAgIC8vIFNvZnQgc3VidGxlIG91dGVyIGdsb3dcbiAgICBiZy5maWxsU3R5bGUoYm9yZGVyQ29sLCAwLjE2KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLTI2LCAtMTUsIDUyLCAzMCwgMTEpO1xuXG4gICAgLy8gQ3Jpc3AgZGFyay1pbmRpZ28gc3BlZWNoIGJ1YmJsZSBpbnRlcmlvclxuICAgIGJnLmZpbGxTdHlsZSgweDEzMGUzNiwgMC45Nyk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0yMywgLTEyLCA0NiwgMjQsIDkpO1xuICAgIGJnLmxpbmVTdHlsZSgyLCBib3JkZXJDb2wsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yMywgLTEyLCA0NiwgMjQsIDkpO1xuXG4gICAgLy8gU3BlZWNoIHRhaWwgcG9pbnRpbmcgdG93YXJkIHRoZSBjaGFyYWN0ZXJcbiAgICBiZy5maWxsU3R5bGUoMHgxMzBlMzYsIDAuOTcpO1xuICAgIGJnLmZpbGxUcmlhbmdsZSgtMTEsIDExLCAtMTcsIDE3LCAtNCwgMTEpO1xuICAgIGJnLmxpbmVTdHlsZSgxLjgsIGJvcmRlckNvbCwgMSk7XG4gICAgYmcubGluZUJldHdlZW4oLTExLCAxMSwgLTE3LCAxNyk7XG4gICAgYmcubGluZUJldHdlZW4oLTE3LCAxNywgLTQsIDExKTtcblxuICAgIC8vIEJvbGQgZ29sZGVuIHJpZ2h0LWFycm93IFwiXHUyMTkyXCIgaW5kaWNhdGluZyBuZXh0IGRlc3RpbmF0aW9uXG4gICAgYmcubGluZVN0eWxlKDIuNCwgYXJyb3dDb2wsIDEpO1xuICAgIGJnLmxpbmVCZXR3ZWVuKC0xNiwgMCwgLTYuNSwgMCk7XG4gICAgYmcuZmlsbFN0eWxlKGFycm93Q29sLCAxKTtcbiAgICBiZy5maWxsVHJpYW5nbGUoLTMsIDAsIC04LjUsIC00LjUsIC04LjUsIDQuNSk7XG5cbiAgICAvLyBNaW5pIHJvb20tY2hpcCBmcmFtZSBhcm91bmQgZGVzdGluYXRpb24gcm9vbSBudW1iZXIgKG1hdGNoZXMgcm9vbSBjb3JuZXIgY2hpcHMpXG4gICAgYmcuZmlsbFN0eWxlKDB4MWQxNzRkLCAwLjk4KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoMCwgLTksIDE5LCAxOCwgNSk7XG4gICAgYmcubGluZVN0eWxlKDEuMywgYm9yZGVyQ29sLCAwLjg1KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAtOSwgMTksIDE4LCA1KTtcblxuICAgIHZpcy5idWJibGVUZXh0LnNldFBvc2l0aW9uKDkuNSwgMCk7XG4gICAgdmlzLmJ1YmJsZVRleHQuc2V0Rm9udFNpemUoMTMpO1xuICAgIHZpcy5idWJibGVUZXh0LnNldFRleHQoU3RyaW5nKGRlc3RSb29tKSk7XG4gICAgdmlzLmJ1YmJsZVRleHQuc2V0Q29sb3IoY2guYWxlcnRlZCA/ICcjZmZiM2NlJyA6ICcjYzRmZmY5Jyk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hDaGFyYWN0ZXJJbmRpY2F0b3JzKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGhpbmtpbmcgPSB0aGlzLnB1enpsZVN0YXRlLnBoYXNlID09PSAndGhpbmtpbmcnO1xuICAgIGNvbnN0IHByZWRpY3Rpb24gPSBpc1RoaW5raW5nID8gcHJlZGljdFRoaW5raW5nVHVybih0aGlzLnB1enpsZVN0YXRlKSA6IG51bGw7XG5cbiAgICBmb3IgKGNvbnN0IGNoIG9mIHRoaXMucHV6emxlU3RhdGUuY2hhcmFjdGVycykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5jaGFyVmlzdWFscy5nZXQoY2guaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBkZWZlcnJlZCA9IHRoaXMuZGVmZXJyZWRDb252ZXJzaW9uVmlzdWFscy5nZXQoY2guaWQpO1xuICAgICAgY29uc3Qgc2hvd0FsZXJ0ID0gZGVmZXJyZWQgPyBkZWZlcnJlZC53YXNBbGVydGVkIDogKGNoLmtpbmQgPT09ICdodW1hbicgJiYgY2guYWxlcnRlZCk7XG4gICAgICB2aXMuYWxlcnRCYWRnZS5zZXRWaXNpYmxlKHNob3dBbGVydCk7XG5cbiAgICAgIGlmIChpc1RoaW5raW5nICYmIGNoLmtpbmQgPT09ICdodW1hbicgJiYgY2gudGFyZ2V0Um9vbSAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBlZmZlY3RpdmVEZXN0ID0gcHJlZGljdGlvbj8uaHVtYW5FZmZlY3RpdmVSb29tcy5nZXQoY2guaWQpID8/IGNoLnRhcmdldFJvb207XG4gICAgICAgIGNvbnN0IGlzQnJlZWRpbmcgPSBwcmVkaWN0aW9uPy5icmVlZGluZ0h1bWFuSWRzLmhhcyhjaC5pZCkgPz8gZmFsc2U7XG4gICAgICAgIHRoaXMucmVuZGVyRGVzdGluYXRpb25CdWJibGUodmlzLCBjaCwgZWZmZWN0aXZlRGVzdCwgaXNCcmVlZGluZyk7XG4gICAgICAgIHZpcy5idWJibGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNUaGlua2luZyAmJiBjaC5raW5kID09PSAnYWxpZW4nICYmIGNoLnRhcmdldFJvb20gIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJEZXN0aW5hdGlvbkJ1YmJsZSh2aXMsIGNoLCBjaC50YXJnZXRSb29tLCBmYWxzZSk7XG4gICAgICAgIHZpcy5idWJibGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5idWJibGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChjaC5raW5kID09PSAnYWxpZW4nKSB7XG4gICAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCgxNiwgdmlzLmJhc2VTY2FsZSAqIDExNik7XG4gICAgICAgIGNvbnN0IGhhc0FsaWVuQnViYmxlID0gY2gudGFyZ2V0Um9vbSAhPT0gbnVsbDtcbiAgICAgICAgdmlzLm9yZGVyQmFkZ2Uuc2V0UG9zaXRpb24oXG4gICAgICAgICAgaGFzQWxpZW5CdWJibGUgPyAtciAqIDAuODIgOiAwLFxuICAgICAgICAgIC1yICogMS4yNCxcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2hvd0FsaWVuT3JkZXIgPVxuICAgICAgICBpc1RoaW5raW5nICYmXG4gICAgICAgIHRoaXMucHV6emxlU3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgICAgY2gua2luZCA9PT0gJ2FsaWVuJyAmJlxuICAgICAgICAodGhpcy5ob3ZlcmVkQ2hhcklkID09PSBjaC5pZCB8fCB0aGlzLmRyYWdnaW5nQWxpZW5JZCA9PT0gY2guaWQpO1xuICAgICAgdmlzLm9yZGVyQmFkZ2Uuc2V0VmlzaWJsZShzaG93QWxpZW5PcmRlcik7XG5cbiAgICAgIGlmICh0aGlzLnB1enpsZVN0YXRlLnBoYXNlICE9PSAncmVzdWx0Jykge1xuICAgICAgICB2aXMuc3RhdHVzVGFnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGlzdFRvU2VnbWVudChcbiAgICBweDogbnVtYmVyLFxuICAgIHB5OiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgKTogbnVtYmVyIHtcbiAgICBjb25zdCB2eCA9IHgyIC0geDE7XG4gICAgY29uc3QgdnkgPSB5MiAtIHkxO1xuICAgIGNvbnN0IGxlblNxID0gdnggKiB2eCArIHZ5ICogdnk7XG4gICAgaWYgKGxlblNxIDwgMC4wMDAxKSByZXR1cm4gTWF0aC5oeXBvdChweCAtIHgxLCBweSAtIHkxKTtcbiAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKChweCAtIHgxKSAqIHZ4ICsgKHB5IC0geTEpICogdnkpIC8gbGVuU3EsIDAsIDEpO1xuICAgIHJldHVybiBNYXRoLmh5cG90KHB4IC0gKHgxICsgdCAqIHZ4KSwgcHkgLSAoeTEgKyB0ICogdnkpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRBbGllbkRyYWcodW5pdDogQ2hhcmFjdGVyU3RhdGUsIHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnZ2luZ0FsaWVuSWQgPSB1bml0LmlkO1xuICAgIHRoaXMuZHJhZ1BhdGggPSBbdW5pdC5yb29tXTtcbiAgICB0aGlzLmxhc3REcmFnWCA9IHBvaW50ZXIueDtcbiAgICB0aGlzLmxhc3REcmFnUG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgdGhpcy5sYXN0RHJhZ1BvaW50ZXJZID0gcG9pbnRlci55O1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGlja3VwJyk7XG5cbiAgICBjb25zdCB2aXMgPSB0aGlzLmNoYXJWaXN1YWxzLmdldCh1bml0LmlkKTtcbiAgICBjb25zdCBzY2FsZSA9IHZpcyA/IHZpcy5iYXNlU2NhbGUgKiAxLjE1IDogMC4yODtcbiAgICBjb25zdCB7IGtleTogdGV4S2V5LCBmcmFtZSB9ID0gdGhpcy5nZXRDaGFyVGV4dHVyZUFuZEZyYW1lKHVuaXQsIHZpcyA/IHZpcy52YXJpYW50SW5kZXggOiAwKTtcbiAgICBpZiAodmlzKSB2aXMuc3ByaXRlLnNldEFscGhhKDAuNCk7XG5cbiAgICB0aGlzLmRyYWdHaG9zdD8uZGVzdHJveSgpO1xuICAgIHRoaXMuZHJhZ0dob3N0ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwb2ludGVyLngsIHBvaW50ZXIueSwgdGV4S2V5LCBmcmFtZSlcbiAgICAgIC5zZXRTY2FsZShzY2FsZSAqIDAuOTIsIHNjYWxlICogMS4xMilcbiAgICAgIC5zZXRBbHBoYSgwLjk1KVxuICAgICAgLnNldERlcHRoKDIwKTtcblxuICAgIHRoaXMudXBkYXRlRHJhZ0hvdmVyUm9vbShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZShwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0FsaWVuSWQgfHwgIXRoaXMuZHJhZ0dob3N0KSByZXR1cm47XG4gICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmxhc3REcmFnWDtcbiAgICB0aGlzLmxhc3REcmFnWCA9IHBvaW50ZXIueDtcbiAgICB0aGlzLmRyYWdHaG9zdC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgLy8gQ3V0ZSBqZWxseSBkYW5nbGUgdGlsdCB3aGVuIGRyYWdnaW5nXG4gICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChkeCAqIDEuMiwgLTE2LCAxNik7XG4gICAgdGhpcy5kcmFnR2hvc3Quc2V0QW5nbGUoUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuZHJhZ0dob3N0LmFuZ2xlLCB0YXJnZXRBbmdsZSwgMC4zNSkpO1xuICAgIHRoaXMudXBkYXRlRHJhZ0hvdmVyUm9vbShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgdGhpcy5sYXN0RHJhZ1BvaW50ZXJYID0gcG9pbnRlci54O1xuICAgIHRoaXMubGFzdERyYWdQb2ludGVyWSA9IHBvaW50ZXIueTtcbiAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURyYWdIb3ZlclJvb20oeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgZm91bmQ6IFJvb21JZCB8IG51bGwgPSBudWxsO1xuICAgIGZvciAoY29uc3QgcmIgb2YgdGhpcy5yb29tQm91bmRzLnZhbHVlcygpKSB7XG4gICAgICBpZiAoeCA+PSByYi5sZWZ0ICYmIHggPD0gcmIubGVmdCArIHJiLnNpemUgJiYgeSA+PSByYi50b3AgJiYgeSA8PSByYi50b3AgKyByYi5zaXplKSB7XG4gICAgICAgIGZvdW5kID0gcmIuaWQ7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmRyYWdIb3ZlclJvb20gPSBmb3VuZDtcblxuICAgIGlmIChmb3VuZCAhPT0gbnVsbCAmJiB0aGlzLmRyYWdnaW5nQWxpZW5JZCkge1xuICAgICAgY29uc3QgdW5pdCA9IHRoaXMucHV6emxlU3RhdGUuY2hhcmFjdGVycy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLmRyYWdnaW5nQWxpZW5JZCk7XG4gICAgICBpZiAodW5pdCkge1xuICAgICAgICBjb25zdCBwcmV2WCA9IHRoaXMubGFzdERyYWdQb2ludGVyWDtcbiAgICAgICAgY29uc3QgcHJldlkgPSB0aGlzLmxhc3REcmFnUG9pbnRlclk7XG4gICAgICAgIHRoaXMuZHJhZ1BhdGggPSBhZHZhbmNlRHJhZ1BhdGgodGhpcy5kcmFnUGF0aCwgZm91bmQsIHVuaXQucm9vbSwgKHJvb21JZCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHJiID0gdGhpcy5yb29tQm91bmRzLmdldChyb29tSWQpO1xuICAgICAgICAgIGlmICghcmIpIHJldHVybiBOdW1iZXIuTUFYX1NBRkVfSU5URUdFUjtcbiAgICAgICAgICByZXR1cm4gdGhpcy5kaXN0VG9TZWdtZW50KHJiLmN4LCByYi5jeSwgcHJldlgsIHByZXZZLCB4LCB5KTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdBbGllbklkKSByZXR1cm47XG4gICAgY29uc3QgdW5pdElkID0gdGhpcy5kcmFnZ2luZ0FsaWVuSWQ7XG4gICAgY29uc3QgZHJhZ2dlZFVuaXQgPSB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnMuZmluZCgoYykgPT4gYy5pZCA9PT0gdW5pdElkKTtcbiAgICB0aGlzLnVwZGF0ZURyYWdIb3ZlclJvb20ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGNvbnN0IHRhcmdldFJvb20gPSB0aGlzLmRyYWdIb3ZlclJvb207XG4gICAgY29uc3QgY3VzdG9tUm91dGUgPVxuICAgICAgdGhpcy5kcmFnUGF0aC5sZW5ndGggPj0gMiAmJlxuICAgICAgdGFyZ2V0Um9vbSAhPT0gbnVsbCAmJlxuICAgICAgdGhpcy5kcmFnUGF0aFt0aGlzLmRyYWdQYXRoLmxlbmd0aCAtIDFdID09PSB0YXJnZXRSb29tXG4gICAgICAgID8gWy4uLnRoaXMuZHJhZ1BhdGhdXG4gICAgICAgIDogdW5kZWZpbmVkO1xuXG4gICAgdGhpcy5jYW5jZWxEcmFnKCk7XG4gICAgdGhpcy5zZWxlY3RlZEFsaWVuSWQgPSBudWxsO1xuXG4gICAgaWYgKHRhcmdldFJvb20gIT09IG51bGwpIHtcbiAgICAgIGlmICh0aGlzLnB1enpsZVN0YXRlLm1vZGUgIT09ICdzdXJ2aXZhbCcpIHtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRoaXMucHV6emxlU3RhdGUubW9kZSA9PT0gJ3R1dG9yaWFsJyAmJlxuICAgICAgICAgIHRoaXMucHV6emxlU3RhdGUudHV0b3JpYWw/LmhpZ2hsaWdodFJvb20gJiZcbiAgICAgICAgICB0YXJnZXRSb29tICE9PSB0aGlzLnB1enpsZVN0YXRlLnR1dG9yaWFsLmhpZ2hsaWdodFJvb20gJiZcbiAgICAgICAgICBkcmFnZ2VkVW5pdCAmJlxuICAgICAgICAgIHRhcmdldFJvb20gIT09IGRyYWdnZWRVbml0LnJvb21cbiAgICAgICAgKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib25rJyk7XG4gICAgICAgICAgdGhpcy5ob29rcy5vblRvYXN0KGBcdTkwRThcdTVDNEIke3RoaXMucHV6emxlU3RhdGUudHV0b3JpYWwuaGlnaGxpZ2h0Um9vbX1cdTMwNzhcdTMwQzlcdTMwRTlcdTMwQzNcdTMwQjBcdTMwNTdcdTMwODhcdTMwNDZcdUZGMDFgKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCByZXMgPSByZWRpcmVjdEFsaWVuKHRoaXMucHV6emxlU3RhdGUsIHVuaXRJZCwgdGFyZ2V0Um9vbSwgY3VzdG9tUm91dGUpO1xuICAgICAgICAgIGlmIChyZXMub2spIHtcbiAgICAgICAgICAgIGlmIChyZXMub3BEZWx0YSAhPT0gdW5kZWZpbmVkICYmIHJlcy5vcERlbHRhIDwgMCkge1xuICAgICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgICAgICAgIHRoaXMucHVsc2VSb29tRWZmZWN0KHRhcmdldFJvb20sIDB4NWNmMmU4KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncmVkaXJlY3QnKTtcbiAgICAgICAgICAgICAgdGhpcy5wdWxzZVJvb21FZmZlY3QodGFyZ2V0Um9vbSwgMHg1Y2ZmMmUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29uc3QgdmlzID0gdGhpcy5jaGFyVmlzdWFscy5nZXQodW5pdElkKTtcbiAgICAgICAgICAgIGlmICh2aXMpIHRoaXMucGxheUplbGx5TGFuZEJvdW5jZSh2aXMpO1xuICAgICAgICAgICAgcmVmcmVzaFR1dG9yaWFsTWV0YSh0aGlzLnB1enpsZVN0YXRlKTtcbiAgICAgICAgICAgIHRoaXMuaG9va3Mub25TdGF0ZUNoYW5nZWQodGhpcy5wdXp6bGVTdGF0ZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChyZXMucmVhc29uKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JvbmsnKTtcbiAgICAgICAgICAgIHRoaXMuaG9va3Mub25Ub2FzdChyZXMucmVhc29uKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChkcmFnZ2VkVW5pdCAmJiB0YXJnZXRSb29tICE9PSBkcmFnZ2VkVW5pdC5yb29tICYmIHRoaXMuaG92ZXJlZENoYXJJZCA9PT0gdW5pdElkKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IG51bGw7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmhvdmVyZWRDaGFySWQgPT09IHVuaXRJZCkge1xuICAgICAgdGhpcy5ob3ZlcmVkQ2hhcklkID0gbnVsbDtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hDaGFyYWN0ZXJJbmRpY2F0b3JzKCk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjYW5jZWxEcmFnKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYWdnaW5nQWxpZW5JZCkge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5jaGFyVmlzdWFscy5nZXQodGhpcy5kcmFnZ2luZ0FsaWVuSWQpO1xuICAgICAgaWYgKHZpcykgdmlzLnNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICB9XG4gICAgdGhpcy5kcmFnZ2luZ0FsaWVuSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ0hvdmVyUm9vbSA9IG51bGw7XG4gICAgdGhpcy5kcmFnUGF0aCA9IFtdO1xuICAgIGlmICh0aGlzLmRyYWdHaG9zdCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3QuZGVzdHJveSgpO1xuICAgICAgdGhpcy5kcmFnR2hvc3QgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3Qm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYm9hcmRHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBpc1RoaW5raW5nID0gdGhpcy5wdXp6bGVTdGF0ZS5waGFzZSA9PT0gJ3RoaW5raW5nJztcbiAgICBjb25zdCBpc0ludGVyYWN0aXZlVGhpbmtpbmcgPSBpc1RoaW5raW5nICYmIHRoaXMucHV6emxlU3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG5cbiAgICBjb25zdCBkcmFnZ2luZ0FsaWVuID0gdGhpcy5kcmFnZ2luZ0FsaWVuSWRcbiAgICAgID8gdGhpcy5wdXp6bGVTdGF0ZS5jaGFyYWN0ZXJzLmZpbmQoKGMpID0+IGMuaWQgPT09IHRoaXMuZHJhZ2dpbmdBbGllbklkKVxuICAgICAgOiBudWxsO1xuXG4gICAgLy8gMS4gRHJhdyBSb2FkcyBmaXJzdCAoYmVoaW5kIHJvb21zKSB3aXRoIHRhY3RpbGUgY2xpY2thYmxlIHN3aXRjaCBidXR0b25zIGR1cmluZyB0aGlua2luZyBwaGFzZVxuICAgIGNvbnN0IHZpc2libGVUcmFwcyA9IHRoaXMuZ2V0VmlzaWJsZVRyYXBzKCk7XG4gICAgZm9yIChjb25zdCByYiBvZiB0aGlzLnJvYWRCb3VuZHMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGlzQmxvY2tlZCA9IHRoaXMucHV6emxlU3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhyYi5rZXkpO1xuICAgICAgY29uc3QgaGFzVHJhcCA9IHZpc2libGVUcmFwcy5oYXMocmIua2V5KTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZFJvYWQgPT09IHJiLmtleSAmJiBpc0ludGVyYWN0aXZlVGhpbmtpbmcgJiYgIXRoaXMuZHJhZ2dpbmdBbGllbklkO1xuXG4gICAgICBjb25zdCBjb3JyaWRvclRoaWNrbmVzcyA9IE1hdGgubWF4KDE1LCB0aGlzLnJvb21TaXplICogMC4xNDUpO1xuXG4gICAgICBpZiAoaXNCbG9ja2VkKSB7XG4gICAgICAgIC8vIFNvZnQgY29yYWwtcGluayBnbG93IGJlaGluZCBibG9ja2VkIGNvcnJpZG9yICh3aXRoIHdhcm0gYW1iZXIgaGludCBpZiBhbHNvIHRyYXBwZWQpXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmY0ZDhkLCBpc0hvdmVyZWQgPyAwLjI4IDogMC4xOCk7XG4gICAgICAgIGlmIChyYi5ob3Jpem9udGFsKSB7XG4gICAgICAgICAgZy5maWxsUmVjdChyYi54MSAtIDIsIHJiLmN5IC0gY29ycmlkb3JUaGlja25lc3MgKiAwLjg1LCByYi54MiAtIHJiLngxICsgNCwgY29ycmlkb3JUaGlja25lc3MgKiAxLjcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGcuZmlsbFJlY3QocmIuY3ggLSBjb3JyaWRvclRoaWNrbmVzcyAqIDAuODUsIHJiLnkxIC0gMiwgY29ycmlkb3JUaGlja25lc3MgKiAxLjcsIHJiLnkyIC0gcmIueTEgKyA0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEJsb2NrZWQgY29ycmlkb3IgYmVkXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MzYxMDJiLCAwLjk0KTtcbiAgICAgICAgaWYgKHJiLmhvcml6b250YWwpIHtcbiAgICAgICAgICBnLmZpbGxSZWN0KHJiLngxIC0gMiwgcmIuY3kgLSBjb3JyaWRvclRoaWNrbmVzcyAvIDIsIHJiLngyIC0gcmIueDEgKyA0LCBjb3JyaWRvclRoaWNrbmVzcyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZy5maWxsUmVjdChyYi5jeCAtIGNvcnJpZG9yVGhpY2tuZXNzIC8gMiwgcmIueTEgLSAyLCBjb3JyaWRvclRoaWNrbmVzcywgcmIueTIgLSByYi55MSArIDQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ29yYWwtcGluayBnbG93aW5nIHJhaWxzIChvciBnb2xkZW4tdGludGVkIHdoZW4gdHJhcHBlZClcbiAgICAgICAgY29uc3QgcmFpbE9mZnNldCA9IGNvcnJpZG9yVGhpY2tuZXNzICogMC40MjtcbiAgICAgICAgZy5saW5lU3R5bGUoaXNIb3ZlcmVkID8gMi41IDogMiwgaXNIb3ZlcmVkID8gMHhmZjgyYWUgOiBoYXNUcmFwID8gMHhmZmI3MDMgOiAweGZmNGQ4ZCwgMC45NSk7XG4gICAgICAgIGlmIChyYi5ob3Jpem9udGFsKSB7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihyYi54MSwgcmIuY3kgLSByYWlsT2Zmc2V0LCByYi54MiwgcmIuY3kgLSByYWlsT2Zmc2V0KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLngxLCByYi5jeSArIHJhaWxPZmZzZXQsIHJiLngyLCByYi5jeSArIHJhaWxPZmZzZXQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocmIuY3ggLSByYWlsT2Zmc2V0LCByYi55MSwgcmIuY3ggLSByYWlsT2Zmc2V0LCByYi55Mik7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihyYi5jeCArIHJhaWxPZmZzZXQsIHJiLnkxLCByYi5jeCArIHJhaWxPZmZzZXQsIHJiLnkyKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRhY3RpbGUgbmVvbiBiYXJyaWVyIGJ1dHRvbiB3aXRoIFggaW4gY2VudGVyIChob3ZlciBoaWdobGlnaHRzIHRvIHNob3cgaXQgY2FuIGJlIGNhbmNlbGVkKVxuICAgICAgICBjb25zdCBiYXNlQnIgPSBNYXRoLm1heCgxMSwgTWF0aC5taW4odGhpcy5yb2FkR2FwICogMC4zNCwgdGhpcy5yb29tU2l6ZSAqIDAuMTA1KSk7XG4gICAgICAgIGNvbnN0IGJyID0gaXNIb3ZlcmVkID8gYmFzZUJyICogMS4xMiA6IGJhc2VCcjtcbiAgICAgICAgY29uc3QgbGlmdFkgPSBpc0hvdmVyZWQgPyAtMSA6IDA7XG4gICAgICAgIGNvbnN0IGNvcm5lclIgPSBiciAqIDAuNTg7XG5cbiAgICAgICAgLy8gT3V0ZXIgaGFsb1xuICAgICAgICBnLmZpbGxTdHlsZShpc0hvdmVyZWQgPyAweDVjZjJlOCA6IGhhc1RyYXAgPyAweGZmZTA0NyA6IDB4ZmY0ZDhkLCBpc0hvdmVyZWQgPyAwLjMyIDogaGFzVHJhcCA/IDAuMjggOiAwLjIyKTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIuY3ggLSBiciAtIDQsIHJiLmN5ICsgbGlmdFkgLSBiciAtIDQsIChiciArIDQpICogMiwgKGJyICsgNCkgKiAyLCBjb3JuZXJSICsgMyk7XG5cbiAgICAgICAgLy8gM0QgYnV0dG9uIGJhc2UvbGlwXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NWMwZTJlLCAwLjk4KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIuY3ggLSBiciwgcmIuY3kgKyBsaWZ0WSAtIGJyICsgMi41LCBiciAqIDIsIGJyICogMiwgY29ybmVyUik7XG5cbiAgICAgICAgLy8gQnV0dG9uIGNhcFxuICAgICAgICBnLmZpbGxTdHlsZShpc0hvdmVyZWQgPyAweDNiMTIzMiA6IDB4MjYwOTFlLCAwLjk4KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIuY3ggLSBiciwgcmIuY3kgKyBsaWZ0WSAtIGJyLCBiciAqIDIsIGJyICogMiwgY29ybmVyUik7XG5cbiAgICAgICAgLy8gU3VidGxlIHRvcCBiZXZlbCBnbGVhbVxuICAgICAgICBnLmxpbmVTdHlsZSgxLjIsIDB4ZmZmZmZmLCAwLjI1KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihyYi5jeCAtIGJyICogMC40OCwgcmIuY3kgKyBsaWZ0WSAtIGJyICsgMi41LCByYi5jeCArIGJyICogMC40OCwgcmIuY3kgKyBsaWZ0WSAtIGJyICsgMi41KTtcblxuICAgICAgICAvLyBCb3JkZXIgKGdvbGQsIHBsdXMgY3lhbiBvdXRlciBoaWdobGlnaHQgb24gaG92ZXIgdG8gc2lnbmFsIHRvZ2dsZS9jYW5jZWwpXG4gICAgICAgIGcubGluZVN0eWxlKDIuNCwgaXNIb3ZlcmVkIHx8IGhhc1RyYXAgPyAweGZmZTA0NyA6IDB4ZmZiNzAzLCAxKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChyYi5jeCAtIGJyLCByYi5jeSArIGxpZnRZIC0gYnIsIGJyICogMiwgYnIgKiAyLCBjb3JuZXJSKTtcbiAgICAgICAgaWYgKGlzSG92ZXJlZCkge1xuICAgICAgICAgIGcubGluZVN0eWxlKDEuNiwgMHg1Y2YyZTgsIDAuOTUpO1xuICAgICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocmIuY3ggLSBiciAtIDIuNSwgcmIuY3kgKyBsaWZ0WSAtIGJyIC0gMi41LCAoYnIgKyAyLjUpICogMiwgKGJyICsgMi41KSAqIDIsIGNvcm5lclIgKyAyKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENyaXNwIFggZ2x5cGhcbiAgICAgICAgZy5saW5lU3R5bGUoMy4xLCBpc0hvdmVyZWQgPyAweGZmZmZmZiA6IDB4ZmY1YzhhLCAxKTtcbiAgICAgICAgY29uc3QgY3IgPSBiciAqIDAuNDY7XG4gICAgICAgIGcubGluZUJldHdlZW4ocmIuY3ggLSBjciwgcmIuY3kgKyBsaWZ0WSAtIGNyLCByYi5jeCArIGNyLCByYi5jeSArIGxpZnRZICsgY3IpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLmN4IC0gY3IsIHJiLmN5ICsgbGlmdFkgKyBjciwgcmIuY3ggKyBjciwgcmIuY3kgKyBsaWZ0WSAtIGNyKTtcblxuICAgICAgICAvLyBJZiB0aGlzIGJsb2NrZWQgcm9hZCBBTFNPIGhhcyBhIG1pbmUsIHNob3cgYSBjbGVhciB5ZWxsb3cgbWluZSBiYWRnZSByaWdodCBiZXNpZGUgdGhlIFggYnV0dG9uXG4gICAgICAgIGlmIChoYXNUcmFwKSB7XG4gICAgICAgICAgY29uc3QgYmFkZ2VSID0gTWF0aC5tYXgoNy41LCBiciAqIDAuNjIpO1xuICAgICAgICAgIGNvbnN0IGJ4ID0gcmIuY3ggKyAocmIuaG9yaXpvbnRhbCA/IGJyICogMC44NSA6IGJyICogMS4xNSk7XG4gICAgICAgICAgY29uc3QgYnkgPSByYi5jeSArIGxpZnRZICsgKHJiLmhvcml6b250YWwgPyAtYnIgKiAxLjE1IDogLWJyICogMC44NSk7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHhmZmUwNDcsIDAuMyk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGJ4LCBieSwgYmFkZ2VSICogMS40NSk7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHgyODFjMDQsIDAuOTgpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShieCwgYnksIGJhZGdlUik7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMS42LCAweGZmZTA0NywgMSk7XG4gICAgICAgICAgZy5zdHJva2VDaXJjbGUoYngsIGJ5LCBiYWRnZVIpO1xuICAgICAgICAgIHRoaXMuZHJhd01pbmVJY29uKGcsIGJ4LCBieSwgYmFkZ2VSICogMC43Mik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENvcnJpZG9yIGdsb3cgKGJyaWdodCBnb2xkZW4teWVsbG93IHdoZW4gdHJhcHBlZCwgc29mdCBwdXJwbGUrY3lhbiB3aGVuIG5vcm1hbClcbiAgICAgICAgaWYgKGhhc1RyYXApIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGZmZTA0NywgaXNIb3ZlcmVkID8gMC4zNCA6IDAuMjQpO1xuICAgICAgICAgIGlmIChyYi5ob3Jpem9udGFsKSB7XG4gICAgICAgICAgICBnLmZpbGxSZWN0KHJiLngxIC0gMiwgcmIuY3kgLSBjb3JyaWRvclRoaWNrbmVzcyAqIDAuOTIsIHJiLngyIC0gcmIueDEgKyA0LCBjb3JyaWRvclRoaWNrbmVzcyAqIDEuODQpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBnLmZpbGxSZWN0KHJiLmN4IC0gY29ycmlkb3JUaGlja25lc3MgKiAwLjkyLCByYi55MSAtIDIsIGNvcnJpZG9yVGhpY2tuZXNzICogMS44NCwgcmIueTIgLSByYi55MSArIDQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZiNzAzLCBpc0hvdmVyZWQgPyAwLjMgOiAwLjE4KTtcbiAgICAgICAgICBpZiAocmIuaG9yaXpvbnRhbCkge1xuICAgICAgICAgICAgZy5maWxsUmVjdChyYi54MSAtIDIsIHJiLmN5IC0gY29ycmlkb3JUaGlja25lc3MgKiAwLjYyLCByYi54MiAtIHJiLngxICsgNCwgY29ycmlkb3JUaGlja25lc3MgKiAxLjI0KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZy5maWxsUmVjdChyYi5jeCAtIGNvcnJpZG9yVGhpY2tuZXNzICogMC42MiwgcmIueTEgLSAyLCBjb3JyaWRvclRoaWNrbmVzcyAqIDEuMjQsIHJiLnkyIC0gcmIueTEgKyA0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBBbWJlci1nb2xkIGNvcnJpZG9yIGJlZFxuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4MzMyNDA2LCAwLjk2KTtcbiAgICAgICAgICBpZiAocmIuaG9yaXpvbnRhbCkge1xuICAgICAgICAgICAgZy5maWxsUmVjdChyYi54MSAtIDIsIHJiLmN5IC0gY29ycmlkb3JUaGlja25lc3MgKiAwLjQsIHJiLngyIC0gcmIueDEgKyA0LCBjb3JyaWRvclRoaWNrbmVzcyAqIDAuOCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGcuZmlsbFJlY3QocmIuY3ggLSBjb3JyaWRvclRoaWNrbmVzcyAqIDAuNCwgcmIueTEgLSAyLCBjb3JyaWRvclRoaWNrbmVzcyAqIDAuOCwgcmIueTIgLSByYi55MSArIDQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFR3aW4gZ2xvd2luZyB5ZWxsb3cgcmFpbHNcbiAgICAgICAgICBjb25zdCByYWlsT2Zmc2V0ID0gY29ycmlkb3JUaGlja25lc3MgKiAwLjQ7XG4gICAgICAgICAgZy5saW5lU3R5bGUoaXNIb3ZlcmVkID8gMi44IDogMi4zLCBpc0hvdmVyZWQgPyAweGZmZWY3YSA6IDB4ZmZlMDQ3LCAwLjk4KTtcbiAgICAgICAgICBpZiAocmIuaG9yaXpvbnRhbCkge1xuICAgICAgICAgICAgZy5saW5lQmV0d2VlbihyYi54MSwgcmIuY3kgLSByYWlsT2Zmc2V0LCByYi54MiwgcmIuY3kgLSByYWlsT2Zmc2V0KTtcbiAgICAgICAgICAgIGcubGluZUJldHdlZW4ocmIueDEsIHJiLmN5ICsgcmFpbE9mZnNldCwgcmIueDIsIHJiLmN5ICsgcmFpbE9mZnNldCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGcubGluZUJldHdlZW4ocmIuY3ggLSByYWlsT2Zmc2V0LCByYi55MSwgcmIuY3ggLSByYWlsT2Zmc2V0LCByYi55Mik7XG4gICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLmN4ICsgcmFpbE9mZnNldCwgcmIueTEsIHJiLmN4ICsgcmFpbE9mZnNldCwgcmIueTIpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN1YnRsZSB5ZWxsb3cgaGF6YXJkIHRpY2tzIGFsb25nIHRoZSBjb3JyaWRvciBhcm1zXG4gICAgICAgICAgZy5saW5lU3R5bGUoMS42LCAweGZmYjcwMywgMC43KTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGZyYWMgb2YgWzAuMjIsIDAuNzhdKSB7XG4gICAgICAgICAgICBjb25zdCBoeCA9IFBoYXNlci5NYXRoLkxpbmVhcihyYi54MSwgcmIueDIsIGZyYWMpO1xuICAgICAgICAgICAgY29uc3QgaHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocmIueTEsIHJiLnkyLCBmcmFjKTtcbiAgICAgICAgICAgIGNvbnN0IHRpY2sgPSBjb3JyaWRvclRoaWNrbmVzcyAqIDAuMjU7XG4gICAgICAgICAgICBpZiAocmIuaG9yaXpvbnRhbCkge1xuICAgICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGh4LCBoeSAtIHRpY2ssIGh4LCBoeSArIHRpY2spO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgZy5saW5lQmV0d2VlbihoeCAtIHRpY2ssIGh5LCBoeCArIHRpY2ssIGh5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gU29mdCBwdXJwbGUgKyBjeWFuIG91dGVyIGF1cmFcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGE4NTVmNywgaXNIb3ZlcmVkID8gMC4yNCA6IDAuMTEpO1xuICAgICAgICAgIGlmIChyYi5ob3Jpem9udGFsKSB7XG4gICAgICAgICAgICBnLmZpbGxSZWN0KHJiLngxIC0gMiwgcmIuY3kgLSBjb3JyaWRvclRoaWNrbmVzcyAqIDAuODIsIHJiLngyIC0gcmIueDEgKyA0LCBjb3JyaWRvclRoaWNrbmVzcyAqIDEuNjQpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBnLmZpbGxSZWN0KHJiLmN4IC0gY29ycmlkb3JUaGlja25lc3MgKiAwLjgyLCByYi55MSAtIDIsIGNvcnJpZG9yVGhpY2tuZXNzICogMS42NCwgcmIueTIgLSByYi55MSArIDQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4MzhlOGZmLCBpc0hvdmVyZWQgPyAwLjI0IDogMC4wOCk7XG4gICAgICAgICAgaWYgKHJiLmhvcml6b250YWwpIHtcbiAgICAgICAgICAgIGcuZmlsbFJlY3QocmIueDEgLSAyLCByYi5jeSAtIGNvcnJpZG9yVGhpY2tuZXNzICogMC41NiwgcmIueDIgLSByYi54MSArIDQsIGNvcnJpZG9yVGhpY2tuZXNzICogMS4xMik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGcuZmlsbFJlY3QocmIuY3ggLSBjb3JyaWRvclRoaWNrbmVzcyAqIDAuNTYsIHJiLnkxIC0gMiwgY29ycmlkb3JUaGlja25lc3MgKiAxLjEyLCByYi55MiAtIHJiLnkxICsgNCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRGVlcCBpbmRpZ28tdmlvbGV0IGNvcnJpZG9yIGJlZFxuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4MTYxNDNjLCAwLjk1KTtcbiAgICAgICAgICBpZiAocmIuaG9yaXpvbnRhbCkge1xuICAgICAgICAgICAgZy5maWxsUmVjdChyYi54MSAtIDIsIHJiLmN5IC0gY29ycmlkb3JUaGlja25lc3MgKiAwLjM4LCByYi54MiAtIHJiLngxICsgNCwgY29ycmlkb3JUaGlja25lc3MgKiAwLjc2KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZy5maWxsUmVjdChyYi5jeCAtIGNvcnJpZG9yVGhpY2tuZXNzICogMC4zOCwgcmIueTEgLSAyLCBjb3JyaWRvclRoaWNrbmVzcyAqIDAuNzYsIHJiLnkyIC0gcmIueTEgKyA0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBUd2luIG5lb24gY3lhbiByYWlsc1xuICAgICAgICAgIGNvbnN0IGxpbmVDb2wgPSBpc0hvdmVyZWQgPyAweGZmN2FhOCA6IDB4NDhlNWZmO1xuICAgICAgICAgIGcubGluZVN0eWxlKGlzSG92ZXJlZCA/IDIuNSA6IDEuOSwgbGluZUNvbCwgaXNIb3ZlcmVkID8gMC45OCA6IDAuODIpO1xuICAgICAgICAgIGNvbnN0IHJhaWxPZmZzZXQgPSBjb3JyaWRvclRoaWNrbmVzcyAqIDAuMzg7XG4gICAgICAgICAgaWYgKHJiLmhvcml6b250YWwpIHtcbiAgICAgICAgICAgIGcubGluZUJldHdlZW4ocmIueDEsIHJiLmN5IC0gcmFpbE9mZnNldCwgcmIueDIsIHJiLmN5IC0gcmFpbE9mZnNldCk7XG4gICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLngxLCByYi5jeSArIHJhaWxPZmZzZXQsIHJiLngyLCByYi5jeSArIHJhaWxPZmZzZXQpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLmN4IC0gcmFpbE9mZnNldCwgcmIueTEsIHJiLmN4IC0gcmFpbE9mZnNldCwgcmIueTIpO1xuICAgICAgICAgICAgZy5saW5lQmV0d2VlbihyYi5jeCArIHJhaWxPZmZzZXQsIHJiLnkxLCByYi5jeCArIHJhaWxPZmZzZXQsIHJiLnkyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoaXNUaGlua2luZykge1xuICAgICAgICAgIC8vIFRhY3RpbGUgM0QgcHVzaC1idXR0b24gc3dpdGNoIGluIHRoZSBjZW50ZXIgb2YgdGhlIHJvYWQgc28gcGxheWVycyBpbW1lZGlhdGVseSBzZWUgaXQgaXMgY2xpY2thYmxlXG4gICAgICAgICAgY29uc3QgYmFzZUJyID0gTWF0aC5tYXgoMTAuNSwgTWF0aC5taW4odGhpcy5yb2FkR2FwICogMC4zMiwgdGhpcy5yb29tU2l6ZSAqIDAuMDk4KSk7XG4gICAgICAgICAgY29uc3QgYnIgPSBpc0hvdmVyZWQgPyBiYXNlQnIgKiAxLjEzIDogYmFzZUJyO1xuICAgICAgICAgIGNvbnN0IGxpZnRZID0gaXNIb3ZlcmVkID8gLTEuMiA6IDA7XG4gICAgICAgICAgY29uc3QgY29ybmVyUiA9IGJyICogMC41NTtcblxuICAgICAgICAgIC8vIFNvZnQgbmVvbiBidXR0b24gZ2xvdyAoZ29sZGVuIHllbGxvdyBpZiB0cmFwcGVkKVxuICAgICAgICAgIGNvbnN0IGhhbG9Db2wgPSBoYXNUcmFwID8gMHhmZmUwNDcgOiBpc0hvdmVyZWQgPyAweGZmNWM4YSA6IDB4MzhlOGZmO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKGhhbG9Db2wsIGhhc1RyYXAgPyAoaXNIb3ZlcmVkID8gMC40NCA6IDAuMzQpIDogKGlzSG92ZXJlZCA/IDAuMzIgOiAwLjE4KSk7XG4gICAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIuY3ggLSBiciAtIDQsIHJiLmN5ICsgbGlmdFkgLSBiciAtIDQsIChiciArIDQpICogMiwgKGJyICsgNCkgKiAyLCBjb3JuZXJSICsgMyk7XG5cbiAgICAgICAgICAvLyAzRCByYWlzZWQga2V5Y2FwIGxpcCBiZW5lYXRoIGJ1dHRvblxuICAgICAgICAgIGNvbnN0IGxpcENvbCA9IGhhc1RyYXAgPyAoaXNIb3ZlcmVkID8gMHg4YTNhMDggOiAweDg1NWEwMCkgOiAoaXNIb3ZlcmVkID8gMHg3YTE2NDAgOiAweDBmNTY3OCk7XG4gICAgICAgICAgZy5maWxsU3R5bGUobGlwQ29sLCAwLjk4KTtcbiAgICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChyYi5jeCAtIGJyLCByYi5jeSArIGxpZnRZIC0gYnIgKyAyLjgsIGJyICogMiwgYnIgKiAyLCBjb3JuZXJSKTtcblxuICAgICAgICAgIC8vIEJ1dHRvbiBmYWNlXG4gICAgICAgICAgY29uc3QgZmFjZUNvbCA9IGhhc1RyYXAgPyAoaXNIb3ZlcmVkID8gMHg0NTIyMGMgOiAweDMzMjQwNCkgOiAoaXNIb3ZlcmVkID8gMHgzYjEzMzggOiAweDFkMjk2Nik7XG4gICAgICAgICAgZy5maWxsU3R5bGUoZmFjZUNvbCwgMC45OCk7XG4gICAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIuY3ggLSBiciwgcmIuY3kgKyBsaWZ0WSAtIGJyLCBiciAqIDIsIGJyICogMiwgY29ybmVyUik7XG5cbiAgICAgICAgICAvLyBUb3Agc3BlY3VsYXIgYmV2ZWwgaGlnaGxpZ2h0XG4gICAgICAgICAgZy5saW5lU3R5bGUoMS4zLCAweGZmZmZmZiwgaXNIb3ZlcmVkID8gMC4zOCA6IDAuMjgpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocmIuY3ggLSBiciAqIDAuNDgsIHJiLmN5ICsgbGlmdFkgLSBiciArIDIuNCwgcmIuY3ggKyBiciAqIDAuNDgsIHJiLmN5ICsgbGlmdFkgLSBiciArIDIuNCk7XG5cbiAgICAgICAgICAvLyBDcmlzcCBuZW9uIGJ1dHRvbiBib3JkZXJcbiAgICAgICAgICBjb25zdCBidG5Cb3JkZXJDb2wgPSBoYXNUcmFwID8gKGlzSG92ZXJlZCA/IDB4ZmY4MmFlIDogMHhmZmUwNDcpIDogKGlzSG92ZXJlZCA/IDB4ZmY3YWE4IDogMHg1Y2YyZTgpO1xuICAgICAgICAgIGcubGluZVN0eWxlKGhhc1RyYXAgfHwgaXNIb3ZlcmVkID8gMi40IDogMiwgYnRuQm9yZGVyQ29sLCAxKTtcbiAgICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHJiLmN4IC0gYnIsIHJiLmN5ICsgbGlmdFkgLSBiciwgYnIgKiAyLCBiciAqIDIsIGNvcm5lclIpO1xuXG4gICAgICAgICAgLy8gQ2VudGVyIGljb246XG4gICAgICAgICAgLy8gLSBXaGVuIHRyYXBwZWQgJiBpZGxlOiBjbGVhciBnbG93aW5nIHllbGxvdyBzcGlrZWQgbWluZSBpY29uIHJpZ2h0IG9uIHRoZSByb2FkIGJ1dHRvbiFcbiAgICAgICAgICAvLyAtIFdoZW4gaG92ZXJlZDogWCBwcmV2aWV3IChwbHVzIGNvcm5lciBtaW5lIGJhZGdlIGlmIHRyYXBwZWQpXG4gICAgICAgICAgLy8gLSBXaGVuIG5vcm1hbCAmIGlkbGU6IGNyaXNwIHJldHJhY3RhYmxlLWdhdGUgYmFyc1xuICAgICAgICAgIGlmIChpc0hvdmVyZWQpIHtcbiAgICAgICAgICAgIGlmIChoYXNUcmFwKSB7XG4gICAgICAgICAgICAgIHRoaXMuZHJhd01pbmVJY29uKGcsIHJiLmN4LCByYi5jeSArIGxpZnRZLCBiciAqIDAuNTYpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgZy5saW5lU3R5bGUoMi42LCBpc0hvdmVyZWQgJiYgaGFzVHJhcCA/IDB4ZmY1YzhhIDogMHhmZmQxNjYsIDAuOTYpO1xuICAgICAgICAgICAgY29uc3QgY3IgPSBiciAqIDAuNDI7XG4gICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLmN4IC0gY3IsIHJiLmN5ICsgbGlmdFkgLSBjciwgcmIuY3ggKyBjciwgcmIuY3kgKyBsaWZ0WSArIGNyKTtcbiAgICAgICAgICAgIGcubGluZUJldHdlZW4ocmIuY3ggLSBjciwgcmIuY3kgKyBsaWZ0WSArIGNyLCByYi5jeCArIGNyLCByYi5jeSArIGxpZnRZIC0gY3IpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoaGFzVHJhcCkge1xuICAgICAgICAgICAgdGhpcy5kcmF3TWluZUljb24oZywgcmIuY3gsIHJiLmN5ICsgbGlmdFksIGJyICogMC42NCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGcubGluZVN0eWxlKDIsIDB4OGVmOWZmLCAwLjkyKTtcbiAgICAgICAgICAgIGNvbnN0IGJhckhhbGYgPSBiciAqIDAuMzY7XG4gICAgICAgICAgICBjb25zdCBiYXJTZXAgPSBiciAqIDAuMjQ7XG4gICAgICAgICAgICBpZiAocmIuaG9yaXpvbnRhbCkge1xuICAgICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLmN4IC0gYmFyU2VwLCByYi5jeSArIGxpZnRZIC0gYmFySGFsZiwgcmIuY3ggLSBiYXJTZXAsIHJiLmN5ICsgbGlmdFkgKyBiYXJIYWxmKTtcbiAgICAgICAgICAgICAgZy5saW5lQmV0d2VlbihyYi5jeCArIGJhclNlcCwgcmIuY3kgKyBsaWZ0WSAtIGJhckhhbGYsIHJiLmN4ICsgYmFyU2VwLCByYi5jeSArIGxpZnRZICsgYmFySGFsZik7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHJiLmN4IC0gYmFySGFsZiwgcmIuY3kgKyBsaWZ0WSAtIGJhclNlcCwgcmIuY3ggKyBiYXJIYWxmLCByYi5jeSArIGxpZnRZIC0gYmFyU2VwKTtcbiAgICAgICAgICAgICAgZy5saW5lQmV0d2VlbihyYi5jeCAtIGJhckhhbGYsIHJiLmN5ICsgbGlmdFkgKyBiYXJTZXAsIHJiLmN4ICsgYmFySGFsZiwgcmIuY3kgKyBsaWZ0WSArIGJhclNlcCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGhhc1RyYXApIHtcbiAgICAgICAgICAvLyBEdXJpbmcgbW92aW5nL3Jlc3VsdCBwaGFzZXMsIHNob3cgYSBwcm9taW5lbnQgZ2xvd2luZyB5ZWxsb3cgbWluZSBkaXNjIHJpZ2h0IGF0IHRoZSByb2FkIGNlbnRlclxuICAgICAgICAgIGNvbnN0IG1pbmVSID0gTWF0aC5tYXgoOCwgTWF0aC5taW4odGhpcy5yb2FkR2FwICogMC4zLCB0aGlzLnJvb21TaXplICogMC4wODgpKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGZmZTA0NywgMC4zMik7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHJiLmN4LCByYi5jeSwgbWluZVIgKiAxLjYpO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4MjgxYzA0LCAwLjk3KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocmIuY3gsIHJiLmN5LCBtaW5lUiAqIDEuMTIpO1xuICAgICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmZlMDQ3LCAxKTtcbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZShyYi5jeCwgcmIuY3ksIG1pbmVSICogMS4xMik7XG4gICAgICAgICAgdGhpcy5kcmF3TWluZUljb24oZywgcmIuY3gsIHJiLmN5LCBtaW5lUiAqIDAuNzIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFN1YnRsZSBzdGVwcGluZyBkb3RzIGR1cmluZyBtb3ZlbWVudC9yZXN1bHQgcGhhc2VzXG4gICAgICAgICAgZy5maWxsU3R5bGUoMHg4YjVjZjYsIDAuMzIpO1xuICAgICAgICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4yOCwgMC41LCAwLjcyXSkge1xuICAgICAgICAgICAgY29uc3QgZHggPSBQaGFzZXIuTWF0aC5MaW5lYXIocmIueDEsIHJiLngyLCBmcmFjKTtcbiAgICAgICAgICAgIGNvbnN0IGR5ID0gUGhhc2VyLk1hdGguTGluZWFyKHJiLnkxLCByYi55MiwgZnJhYyk7XG4gICAgICAgICAgICBnLmZpbGxDaXJjbGUoZHgsIGR5LCAyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBEcmF3IDkgUm9vbXMgd2l0aCBzb2Z0IGJhbGFuY2VkIHB1cnBsZSAmIGN5YW4gbmVvbiBnbG93XG4gICAgZm9yIChjb25zdCByYiBvZiB0aGlzLnJvb21Cb3VuZHMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGlzRHJhZ1RhcmdldFZhbGlkID1cbiAgICAgICAgZHJhZ2dpbmdBbGllbiAhPT0gdW5kZWZpbmVkICYmXG4gICAgICAgIGRyYWdnaW5nQWxpZW4gIT09IG51bGwgJiZcbiAgICAgICAgcmIuaWQgIT09IGRyYWdnaW5nQWxpZW4ucm9vbSAmJlxuICAgICAgICB0aGlzLmRyYWdIb3ZlclJvb20gPT09IHJiLmlkO1xuICAgICAgY29uc3QgaXNPbkRyYWdQYXRoID1cbiAgICAgICAgZHJhZ2dpbmdBbGllbiAhPT0gdW5kZWZpbmVkICYmXG4gICAgICAgIGRyYWdnaW5nQWxpZW4gIT09IG51bGwgJiZcbiAgICAgICAgcmIuaWQgIT09IGRyYWdnaW5nQWxpZW4ucm9vbSAmJlxuICAgICAgICByYi5pZCAhPT0gdGhpcy5kcmFnSG92ZXJSb29tICYmXG4gICAgICAgIHRoaXMuZHJhZ1BhdGguaW5jbHVkZXMocmIuaWQpO1xuICAgICAgY29uc3QgaXNEcmFnQ2FuZGlkYXRlID1cbiAgICAgICAgZHJhZ2dpbmdBbGllbiAhPT0gdW5kZWZpbmVkICYmIGRyYWdnaW5nQWxpZW4gIT09IG51bGwgJiYgcmIuaWQgIT09IGRyYWdnaW5nQWxpZW4ucm9vbTtcbiAgICAgIGNvbnN0IGlzUmVmdW5kUm9vbSA9XG4gICAgICAgIGRyYWdnaW5nQWxpZW4gIT09IHVuZGVmaW5lZCAmJlxuICAgICAgICBkcmFnZ2luZ0FsaWVuICE9PSBudWxsICYmXG4gICAgICAgIGRyYWdnaW5nQWxpZW4ucmVkaXJlY3RlZFRoaXNUdXJuICYmXG4gICAgICAgIGRyYWdnaW5nQWxpZW4uaW5pdGlhbFRhcmdldFJvb20gPT09IHJiLmlkICYmXG4gICAgICAgICh0aGlzLmRyYWdIb3ZlclJvb20gPT09IHJiLmlkXG4gICAgICAgICAgPyByb3V0ZXNFcXVhbCh0aGlzLmRyYWdQYXRoLCBkcmFnZ2luZ0FsaWVuLmluaXRpYWxSb3V0ZSlcbiAgICAgICAgICA6IGlzUm91dGVQcmVmaXgodGhpcy5kcmFnUGF0aCwgZHJhZ2dpbmdBbGllbi5pbml0aWFsUm91dGUpKTtcblxuICAgICAgY29uc3QgcmFkID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnJvb21TaXplICogMC4xNCwgMTIsIDE4KSk7XG4gICAgICBjb25zdCBpc1N1cnZpdmFsRHJhZyA9IHRoaXMucHV6emxlU3RhdGUubW9kZSA9PT0gJ3N1cnZpdmFsJztcbiAgICAgIGNvbnN0IGRyYWdQcmltYXJ5Q29sID0gaXNTdXJ2aXZhbERyYWcgPyAweGZmNWNhOCA6IDB4NWNmZjJlO1xuICAgICAgY29uc3QgZHJhZ1BhdGhDb2wgPSBpc1N1cnZpdmFsRHJhZyA/IDB4ZmY3N2M4IDogMHg2ZGZmNDc7XG4gICAgICBjb25zdCBkcmFnQ2FuZENvbCA9IGlzU3Vydml2YWxEcmFnID8gMHhmZjg1YzAgOiAweDhjZmY2NjtcbiAgICAgIGNvbnN0IGRyYWdSZWZ1bmRDb2wgPSBpc1N1cnZpdmFsRHJhZyA/IDB4ZmZlMDQ3IDogMHg1Y2YyZTg7XG5cbiAgICAgIC8vIFNvZnQgbXVsdGktbGF5ZXIgb3V0ZXIgbmVvbiBnbG93IChiYWxhbmNlZCBzbyByb29tIG51bWJlcnMgJiBidWJibGVzIHN0YXkgc3VwZXIgY3Jpc3ApXG4gICAgICBpZiAoaXNEcmFnVGFyZ2V0VmFsaWQpIHtcbiAgICAgICAgY29uc3QgaG92ZXJDb2wgPSBpc1JlZnVuZFJvb20gPyBkcmFnUmVmdW5kQ29sIDogZHJhZ1ByaW1hcnlDb2w7XG4gICAgICAgIGcuZmlsbFN0eWxlKGhvdmVyQ29sLCAwLjE0KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIubGVmdCAtIDksIHJiLnRvcCAtIDksIHJiLnNpemUgKyAxOCwgcmIuc2l6ZSArIDE4LCByYWQgKyA2KTtcbiAgICAgICAgZy5maWxsU3R5bGUoaG92ZXJDb2wsIDAuMjIpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChyYi5sZWZ0IC0gNCwgcmIudG9wIC0gNCwgcmIuc2l6ZSArIDgsIHJiLnNpemUgKyA4LCByYWQgKyAzKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNPbkRyYWdQYXRoKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKGRyYWdQcmltYXJ5Q29sLCAwLjE3KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIubGVmdCAtIDYsIHJiLnRvcCAtIDYsIHJiLnNpemUgKyAxMiwgcmIuc2l6ZSArIDEyLCByYWQgKyA0KTtcbiAgICAgIH0gZWxzZSBpZiAoaXNEcmFnQ2FuZGlkYXRlKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKGlzUmVmdW5kUm9vbSA/IGRyYWdSZWZ1bmRDb2wgOiBkcmFnUHJpbWFyeUNvbCwgaXNSZWZ1bmRSb29tID8gMC4xNCA6IDAuMDkpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChyYi5sZWZ0IC0gNSwgcmIudG9wIC0gNSwgcmIuc2l6ZSArIDEwLCByYi5zaXplICsgMTAsIHJhZCArIDQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gT3V0ZXIgc29mdCBwdXJwbGUgaGFsb1xuICAgICAgICBnLmZpbGxTdHlsZSgweGE4NTVmNywgMC4wOSk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJiLmxlZnQgLSA3LCByYi50b3AgLSA3LCByYi5zaXplICsgMTQsIHJiLnNpemUgKyAxNCwgcmFkICsgNSk7XG4gICAgICAgIC8vIElubmVyIHNvZnQgY3lhbiBoYWxvXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MzhlOGZmLCAwLjEpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChyYi5sZWZ0IC0gMywgcmIudG9wIC0gMywgcmIuc2l6ZSArIDYsIHJiLnNpemUgKyA2LCByYWQgKyAyKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hhbWJlciBiYWNrZ3JvdW5kIChkZWVwIG5hdnktaW5kaWdvIHdpdGggd2FybSB2aW9sZXQgdGludClcbiAgICAgIGcuZmlsbFN0eWxlKDB4MTUxNDNhLCAwLjk0KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJiLmxlZnQsIHJiLnRvcCwgcmIuc2l6ZSwgcmIuc2l6ZSwgcmFkKTtcblxuICAgICAgLy8gU3VidGxlIGlubmVyIGZsb29yIGRlY2sgcGFkXG4gICAgICBjb25zdCBkZWNrUGFkID0gTWF0aC5tYXgoNSwgTWF0aC5yb3VuZCh0aGlzLnJvb21TaXplICogMC4wNTUpKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MWQxYTRkLCAwLjU1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICByYi5sZWZ0ICsgZGVja1BhZCxcbiAgICAgICAgcmIudG9wICsgZGVja1BhZCxcbiAgICAgICAgcmIuc2l6ZSAtIGRlY2tQYWQgKiAyLFxuICAgICAgICByYi5zaXplIC0gZGVja1BhZCAqIDIsXG4gICAgICAgIE1hdGgubWF4KDYsIHJhZCAtIDUpLFxuICAgICAgKTtcbiAgICAgIGcubGluZVN0eWxlKDEuMiwgMHg1YzRiYjgsIDAuNDUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgcmIubGVmdCArIGRlY2tQYWQsXG4gICAgICAgIHJiLnRvcCArIGRlY2tQYWQsXG4gICAgICAgIHJiLnNpemUgLSBkZWNrUGFkICogMixcbiAgICAgICAgcmIuc2l6ZSAtIGRlY2tQYWQgKiAyLFxuICAgICAgICBNYXRoLm1heCg2LCByYWQgLSA1KSxcbiAgICAgICk7XG5cbiAgICAgIC8vIFRpbnkgY3V0ZSBuZW9uIGNvcm5lciByaXZldHMgaW4gYm90dG9tIGNvcm5lcnNcbiAgICAgIGNvbnN0IHJpdmV0SW5zZXQgPSBNYXRoLm1heCg5LCBNYXRoLnJvdW5kKHRoaXMucm9vbVNpemUgKiAwLjA5NSkpO1xuICAgICAgZy5maWxsU3R5bGUoMHhiOTdjZmYsIDAuNDIpO1xuICAgICAgZy5maWxsQ2lyY2xlKHJiLmxlZnQgKyByaXZldEluc2V0LCByYi50b3AgKyByYi5zaXplIC0gcml2ZXRJbnNldCwgMik7XG4gICAgICBnLmZpbGxDaXJjbGUocmIubGVmdCArIHJiLnNpemUgLSByaXZldEluc2V0LCByYi50b3AgKyByYi5zaXplIC0gcml2ZXRJbnNldCwgMik7XG5cbiAgICAgIC8vIE91dGVyIHNvZnQgcHVycGxlIHJpbSArIGNyaXNwIGN5YW4gbmVvbiBib3JkZXJcbiAgICAgIGlmICghaXNEcmFnVGFyZ2V0VmFsaWQgJiYgIWlzRHJhZ0NhbmRpZGF0ZSkge1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjIsIDB4YTg1NWY3LCAwLjI1KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChyYi5sZWZ0IC0gMSwgcmIudG9wIC0gMSwgcmIuc2l6ZSArIDIsIHJiLnNpemUgKyAyLCByYWQgKyAxKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGJvcmRlckNvbCA9IGlzRHJhZ1RhcmdldFZhbGlkXG4gICAgICAgID8gaXNSZWZ1bmRSb29tXG4gICAgICAgICAgPyBkcmFnUmVmdW5kQ29sXG4gICAgICAgICAgOiBkcmFnUHJpbWFyeUNvbFxuICAgICAgICA6IGlzT25EcmFnUGF0aFxuICAgICAgICAgID8gZHJhZ1BhdGhDb2xcbiAgICAgICAgICA6IGlzRHJhZ0NhbmRpZGF0ZVxuICAgICAgICAgICAgPyBpc1JlZnVuZFJvb21cbiAgICAgICAgICAgICAgPyBkcmFnUmVmdW5kQ29sXG4gICAgICAgICAgICAgIDogZHJhZ0NhbmRDb2xcbiAgICAgICAgICAgIDogMHg0NWU4ZmY7XG4gICAgICBjb25zdCBib3JkZXJBbHBoYSA9IGlzRHJhZ1RhcmdldFZhbGlkID8gMSA6IGlzT25EcmFnUGF0aCA/IDAuOTUgOiBpc0RyYWdDYW5kaWRhdGUgPyAwLjgyIDogMC44NTtcbiAgICAgIGcubGluZVN0eWxlKGlzRHJhZ1RhcmdldFZhbGlkID8gMy4yIDogaXNPbkRyYWdQYXRoID8gMi42IDogMi4yLCBib3JkZXJDb2wsIGJvcmRlckFscGhhKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocmIubGVmdCwgcmIudG9wLCByYi5zaXplLCByYi5zaXplLCByYWQpO1xuXG4gICAgICAvLyBSb29tIG51bWJlciBjb3JuZXIgY2hpcCAoY3Jpc3AsIGhpZ2gtY29udHJhc3QgcGlsbClcbiAgICAgIGNvbnN0IGNoaXBQYWQgPSBNYXRoLm1heCg0LCBNYXRoLnJvdW5kKHRoaXMucm9vbVNpemUgKiAwLjA0NSkpO1xuICAgICAgY29uc3QgY2hpcFNpemUgPSBNYXRoLm1heCgyMCwgdGhpcy5yb29tU2l6ZSAqIDAuMTc1KTtcbiAgICAgIGNvbnN0IGNoaXBSYWQgPSBNYXRoLm1heCg2LCBNYXRoLnJvdW5kKGNoaXBTaXplICogMC4zNSkpO1xuICAgICAgZy5maWxsU3R5bGUoMHgxYjE1NDgsIDAuOTcpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocmIubGVmdCArIGNoaXBQYWQsIHJiLnRvcCArIGNoaXBQYWQsIGNoaXBTaXplLCBjaGlwU2l6ZSwgY2hpcFJhZCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4N2VmM2ZmLCAwLjc1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocmIubGVmdCArIGNoaXBQYWQsIHJiLnRvcCArIGNoaXBQYWQsIGNoaXBTaXplLCBjaGlwU2l6ZSwgY2hpcFJhZCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVSb2FkSG92ZXJUb29sdGlwKCk7XG4gICAgdGhpcy51cGRhdGVBbGVydEhvdmVyVG9vbHRpcCgpO1xuICAgIHRoaXMucmVkcmF3Um91dGVzKCk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJIb3ZlclRvb2x0aXBzKCk6IHZvaWQge1xuICAgIHRoaXMuaG92ZXJlZFJvYWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENoYXJJZCA9IG51bGw7XG4gICAgaWYgKHRoaXMucm9hZEhvdmVyVG9vbHRpcCkgdGhpcy5yb2FkSG92ZXJUb29sdGlwLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGlmICh0aGlzLmFsZXJ0SG92ZXJUb29sdGlwKSB0aGlzLmFsZXJ0SG92ZXJUb29sdGlwLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucmVmcmVzaENoYXJhY3RlckluZGljYXRvcnMoKTtcbiAgICB0aGlzLnJlZHJhd1JvdXRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbGVydEhvdmVyVG9vbHRpcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWxlcnRIb3ZlclRvb2x0aXApIHJldHVybjtcbiAgICBjb25zdCBzaG93ID1cbiAgICAgIHRoaXMuaG92ZXJlZENoYXJJZCAhPT0gbnVsbCAmJlxuICAgICAgdGhpcy5wdXp6bGVTdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgdGhpcy5wdXp6bGVTdGF0ZS5waGFzZSA9PT0gJ3RoaW5raW5nJyAmJlxuICAgICAgIXRoaXMuZHJhZ2dpbmdBbGllbklkICYmXG4gICAgICAhdGhpcy5ob29rcy5pc1J1bGVzT3BlbigpO1xuXG4gICAgaWYgKCFzaG93IHx8ICF0aGlzLmhvdmVyZWRDaGFySWQpIHtcbiAgICAgIHRoaXMuYWxlcnRIb3ZlclRvb2x0aXAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY2ggPSB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5ob3ZlcmVkQ2hhcklkKTtcbiAgICBjb25zdCB2aXMgPSB0aGlzLmNoYXJWaXN1YWxzLmdldCh0aGlzLmhvdmVyZWRDaGFySWQpO1xuICAgIGlmICghY2ggfHwgY2gua2luZCAhPT0gJ2h1bWFuJyB8fCAhY2guYWxlcnRlZCB8fCAhdmlzKSB7XG4gICAgICB0aGlzLmFsZXJ0SG92ZXJUb29sdGlwLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGxhYmVsID0gJ1x1OEI2Nlx1NjIxMlx1MzBFMlx1MzBGQ1x1MzBDOVx1RkYxQVx1NEUwMFx1NzU2QVx1NjcwMFx1NTIxRFx1MzA2Qlx1OTAxQVx1MzA2M1x1MzA1Rlx1OTA1M1x1MzA2Qlx1NTczMFx1OTZGN1x1MzA5Mlx1NEVENVx1NjM5Qlx1MzA1MVx1MzA3RVx1MzA1OSc7XG4gICAgY29uc3QgbWF4V3JhcFcgPSBNYXRoLm1heCgyMDAsIHRoaXMuc2NhbGUud2lkdGggLSA0OCk7XG4gICAgdGhpcy5hbGVydEhvdmVyVG9vbHRpcFRleHQuc2V0V29yZFdyYXBXaWR0aChtYXhXcmFwVywgdHJ1ZSk7XG4gICAgdGhpcy5hbGVydEhvdmVyVG9vbHRpcFRleHQuc2V0VGV4dChsYWJlbCk7XG5cbiAgICBjb25zdCBwYWRYID0gMTI7XG4gICAgY29uc3QgcGFkWSA9IDc7XG4gICAgY29uc3QgdyA9IE1hdGguY2VpbCh0aGlzLmFsZXJ0SG92ZXJUb29sdGlwVGV4dC53aWR0aCkgKyBwYWRYICogMjtcbiAgICBjb25zdCBoID0gTWF0aC5jZWlsKHRoaXMuYWxlcnRIb3ZlclRvb2x0aXBUZXh0LmhlaWdodCkgKyBwYWRZICogMjtcblxuICAgIHRoaXMuYWxlcnRIb3ZlclRvb2x0aXBCZy5jbGVhcigpO1xuICAgIC8vIFN1YnRsZSBuZW9uIHBpbmsgb3V0ZXIgZ2xvd1xuICAgIHRoaXMuYWxlcnRIb3ZlclRvb2x0aXBCZy5maWxsU3R5bGUoMHhmZjRkOGQsIDAuMjIpO1xuICAgIHRoaXMuYWxlcnRIb3ZlclRvb2x0aXBCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyIC0gMywgLWggLyAyIC0gMywgdyArIDYsIGggKyA2LCAxMik7XG4gICAgLy8gQ3Jpc3AgZGFyayBwbHVtIGJhY2tpbmdcbiAgICB0aGlzLmFsZXJ0SG92ZXJUb29sdGlwQmcuZmlsbFN0eWxlKDB4MWIwYjJlLCAwLjk2KTtcbiAgICB0aGlzLmFsZXJ0SG92ZXJUb29sdGlwQmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgLy8gTmVvbiBwaW5rIGJvcmRlclxuICAgIHRoaXMuYWxlcnRIb3ZlclRvb2x0aXBCZy5saW5lU3R5bGUoMS44LCAweGZmNGQ4ZCwgMC45OCk7XG4gICAgdGhpcy5hbGVydEhvdmVyVG9vbHRpcEJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG5cbiAgICBjb25zdCByID0gTWF0aC5tYXgoMTYsIHZpcy5iYXNlU2NhbGUgKiAxMTYpO1xuICAgIGNvbnN0IHsgdG9wU2FmZSwgYm90dG9tU2FmZSwgc2lkZVNhZmUgfSA9IHRoaXMuZ2V0U2FmZUluc2V0cyh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgMywgMyk7XG4gICAgY29uc3QgbWFyZ2luWCA9IE1hdGgubWF4KDEyLCBzaWRlU2FmZSk7XG5cbiAgICAvLyBQcmVmZXIgcGxhY2luZyBiZWxvdyB0aGUgY2hhcmFjdGVyIHNvIGl0IG5ldmVyIGNvdmVycyB0aGUgc3ByaXRlLCAnIScgYmFkZ2UsIG9yIGRlc3RpbmF0aW9uIGJ1YmJsZVxuICAgIGxldCB0eSA9IHZpcy5jb250YWluZXIueSArIHIgKyAxNCArIGggLyAyO1xuICAgIGlmICh0eSArIGggLyAyID4gdGhpcy5zY2FsZS5oZWlnaHQgLSBib3R0b21TYWZlKSB7XG4gICAgICB0eSA9IHZpcy5jb250YWluZXIueSAtIHIgLSAyOCAtIGggLyAyO1xuICAgIH1cbiAgICB0eSA9IFBoYXNlci5NYXRoLkNsYW1wKHR5LCB0b3BTYWZlICsgaCAvIDIsIHRoaXMuc2NhbGUuaGVpZ2h0IC0gYm90dG9tU2FmZSAtIGggLyAyKTtcbiAgICBjb25zdCB0eCA9IFBoYXNlci5NYXRoLkNsYW1wKHZpcy5jb250YWluZXIueCwgbWFyZ2luWCArIHcgLyAyLCB0aGlzLnNjYWxlLndpZHRoIC0gbWFyZ2luWCAtIHcgLyAyKTtcblxuICAgIHRoaXMuYWxlcnRIb3ZlclRvb2x0aXAuc2V0UG9zaXRpb24odHgsIHR5KS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSb2FkSG92ZXJUb29sdGlwKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yb2FkSG92ZXJUb29sdGlwKSByZXR1cm47XG4gICAgY29uc3Qgc2hvdyA9XG4gICAgICB0aGlzLmhvdmVyZWRSb2FkICE9PSBudWxsICYmXG4gICAgICB0aGlzLnB1enpsZVN0YXRlLnBoYXNlID09PSAndGhpbmtpbmcnICYmXG4gICAgICB0aGlzLnB1enpsZVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy5kcmFnZ2luZ0FsaWVuSWQ7XG5cbiAgICBpZiAoIXNob3cgfHwgIXRoaXMuaG92ZXJlZFJvYWQpIHtcbiAgICAgIHRoaXMucm9hZEhvdmVyVG9vbHRpcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCByYiA9IHRoaXMucm9hZEJvdW5kcy5nZXQodGhpcy5ob3ZlcmVkUm9hZCk7XG4gICAgaWYgKCFyYikge1xuICAgICAgdGhpcy5yb2FkSG92ZXJUb29sdGlwLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGlzQmxvY2tlZCA9IHRoaXMucHV6emxlU3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhyYi5rZXkpO1xuICAgIGNvbnN0IGhhc1RyYXAgPSB0aGlzLmdldFZpc2libGVUcmFwcygpLmhhcyhyYi5rZXkpO1xuICAgIGNvbnN0IGJhc2VMYWJlbCA9IGlzQmxvY2tlZCA/ICdcdTg5RTNcdTk2NjQgKCsxKScgOiAnXHU1QzAxXHU5Mzk2ICgtMSknO1xuICAgIGNvbnN0IGxhYmVsID0gaGFzVHJhcCA/IGAke2Jhc2VMYWJlbH0gXHUzMEZCIFx1NTczMFx1OTZGN1x1MzA0Mlx1MzA4QWAgOiBiYXNlTGFiZWw7XG4gICAgY29uc3QgYm9yZGVyQ29sID0gaXNCbG9ja2VkID8gMHg1Y2YyZTggOiBoYXNUcmFwID8gMHhmZmUwNDcgOiAweGZmNWM4YTtcbiAgICBjb25zdCB0ZXh0Q29sID0gaXNCbG9ja2VkID8gJyNhOGZmZjYnIDogaGFzVHJhcCA/ICcjZmZmM2E4JyA6ICcjZmZkNmU2JztcblxuICAgIHRoaXMucm9hZEhvdmVyVG9vbHRpcFRleHQuc2V0VGV4dChsYWJlbCkuc2V0Q29sb3IodGV4dENvbCk7XG4gICAgY29uc3QgcGFkWCA9IDg7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDYyLCBNYXRoLmNlaWwodGhpcy5yb2FkSG92ZXJUb29sdGlwVGV4dC53aWR0aCkgKyBwYWRYICogMik7XG4gICAgY29uc3QgaCA9IDIxO1xuXG4gICAgdGhpcy5yb2FkSG92ZXJUb29sdGlwQmcuY2xlYXIoKTtcbiAgICB0aGlzLnJvYWRIb3ZlclRvb2x0aXBCZy5maWxsU3R5bGUoMHgxMjBkMzMsIDAuOTYpO1xuICAgIHRoaXMucm9hZEhvdmVyVG9vbHRpcEJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgdGhpcy5yb2FkSG92ZXJUb29sdGlwQmcubGluZVN0eWxlKDEuNiwgYm9yZGVyQ29sLCAwLjk1KTtcbiAgICB0aGlzLnJvYWRIb3ZlclRvb2x0aXBCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG5cbiAgICBjb25zdCBvZmZzZXRZID0gLU1hdGgubWF4KDI0LCB0aGlzLnJvb21TaXplICogMC4xOSk7XG4gICAgY29uc3QgeyB0b3BTYWZlLCBib3R0b21TYWZlLCBzaWRlU2FmZSB9ID0gdGhpcy5nZXRTYWZlSW5zZXRzKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCAzLCAzKTtcbiAgICBjb25zdCBtYXJnaW5YID0gTWF0aC5tYXgoMTAsIHNpZGVTYWZlKTtcbiAgICBjb25zdCB0eCA9IFBoYXNlci5NYXRoLkNsYW1wKHJiLmN4LCBtYXJnaW5YICsgdyAvIDIsIHRoaXMuc2NhbGUud2lkdGggLSBtYXJnaW5YIC0gdyAvIDIpO1xuICAgIGNvbnN0IHR5ID0gUGhhc2VyLk1hdGguQ2xhbXAocmIuY3kgKyBvZmZzZXRZLCB0b3BTYWZlICsgaCAvIDIsIHRoaXMuc2NhbGUuaGVpZ2h0IC0gYm90dG9tU2FmZSAtIGggLyAyKTtcbiAgICB0aGlzLnJvYWRIb3ZlclRvb2x0aXAuc2V0UG9zaXRpb24odHgsIHR5KS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdSb3V0ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgcmcgPSB0aGlzLnJvdXRlR3JhcGhpY3M7XG4gICAgcmcuY2xlYXIoKTtcblxuICAgIGlmICh0aGlzLnB1enpsZVN0YXRlLnBoYXNlICE9PSAndGhpbmtpbmcnKSByZXR1cm47XG5cbiAgICAvLyAxLiBXaGlsZSBkcmFnZ2luZyBhIGNvbnRyb2xsYWJsZSB1bml0LCBkaXNwbGF5IGl0cyBkcmFnZ2VkIHJvdXRlIChvciBjdXJyZW50IHJvdXRlIHdoaWxlIHN0aWxsIGluIHN0YXJ0IHJvb20pXG4gICAgaWYgKHRoaXMuZHJhZ2dpbmdBbGllbklkKSB7XG4gICAgICBjb25zdCB1bml0ID0gdGhpcy5wdXp6bGVTdGF0ZS5jaGFyYWN0ZXJzLmZpbmQoKGMpID0+IGMuaWQgPT09IHRoaXMuZHJhZ2dpbmdBbGllbklkKTtcbiAgICAgIGlmICh1bml0KSB7XG4gICAgICAgIGNvbnN0IGlzU3Vydml2YWwgPSB0aGlzLnB1enpsZVN0YXRlLm1vZGUgPT09ICdzdXJ2aXZhbCc7XG4gICAgICAgIGNvbnN0IGJhc2VDb2wgPSBpc1N1cnZpdmFsID8gKHVuaXQuYWxlcnRlZCA/IDB4ZmY0ZDhkIDogMHgwMGY1ZDQpIDogMHgzOWZmMTQ7XG4gICAgICAgIGNvbnN0IHJlZnVuZENvbCA9IGlzU3Vydml2YWwgPyAweGZmZTA0NyA6IDB4NWNmMmU4O1xuICAgICAgICBpZiAodGhpcy5kcmFnUGF0aC5sZW5ndGggPj0gMikge1xuICAgICAgICAgIGNvbnN0IGlzUmVmdW5kUHJldmlldyA9XG4gICAgICAgICAgICB1bml0LnJlZGlyZWN0ZWRUaGlzVHVybiAmJlxuICAgICAgICAgICAgdGhpcy5kcmFnSG92ZXJSb29tID09PSB1bml0LmluaXRpYWxUYXJnZXRSb29tICYmXG4gICAgICAgICAgICByb3V0ZXNFcXVhbCh0aGlzLmRyYWdQYXRoLCB1bml0LmluaXRpYWxSb3V0ZSk7XG4gICAgICAgICAgY29uc3QgcHJldmlld0NvbG9yID0gaXNSZWZ1bmRQcmV2aWV3ID8gcmVmdW5kQ29sIDogYmFzZUNvbDtcbiAgICAgICAgICB0aGlzLmRyYXdSb3V0ZVBhdGgocmcsIHRoaXMuZHJhZ1BhdGgsIHByZXZpZXdDb2xvciwgMC45NiwgNCwgMCk7XG4gICAgICAgIH0gZWxzZSBpZiAodW5pdC5yb3V0ZS5sZW5ndGggPj0gMikge1xuICAgICAgICAgIHRoaXMuZHJhd1JvdXRlUGF0aChyZywgdW5pdC5yb3V0ZSwgYmFzZUNvbCwgMC44NSwgMy40LCAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIE9ubHkgZGlzcGxheSB0aGUgcHJlZGljdGVkIG1vdmVtZW50IHJvdXRlIGZvciB0aGUgY2hhcmFjdGVyIGN1cnJlbnRseSBob3ZlcmVkIGJ5IHRoZSBjdXJzb3JcbiAgICBpZiAoIXRoaXMuaG92ZXJlZENoYXJJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNoID0gdGhpcy5wdXp6bGVTdGF0ZS5jaGFyYWN0ZXJzLmZpbmQoKGMpID0+IGMuaWQgPT09IHRoaXMuaG92ZXJlZENoYXJJZCk7XG4gICAgaWYgKCFjaCB8fCBjaC5yb3V0ZS5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgICBpZiAoY2gua2luZCA9PT0gJ2h1bWFuJykge1xuICAgICAgY29uc3QgY29sID0gY2guYWxlcnRlZCA/IDB4ZmYyYTZkIDogMHgwMGY1ZDQ7XG4gICAgICBjb25zdCB7IHJlYWNoYWJsZVJvdXRlLCBibG9ja2VkVGFpbCwgZWZmZWN0aXZlUm9vbSB9ID0gZ2V0RWZmZWN0aXZlSHVtYW5Sb3V0ZShcbiAgICAgICAgY2gsXG4gICAgICAgIHRoaXMucHV6emxlU3RhdGUuYmxvY2tlZFJvYWRzLFxuICAgICAgKTtcbiAgICAgIGlmIChibG9ja2VkVGFpbC5sZW5ndGggPj0gMikge1xuICAgICAgICB0aGlzLmRyYXdSb3V0ZVBhdGgocmcsIGJsb2NrZWRUYWlsLCBjb2wsIDAuMjQsIDIuNCwgMCk7XG4gICAgICB9XG4gICAgICBpZiAocmVhY2hhYmxlUm91dGUubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdGhpcy5kcmF3Um91dGVQYXRoKHJnLCByZWFjaGFibGVSb3V0ZSwgY29sLCAwLjk0LCAzLjQsIDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc3RheVJiID0gdGhpcy5yb29tQm91bmRzLmdldChlZmZlY3RpdmVSb29tKTtcbiAgICAgICAgaWYgKHN0YXlSYikge1xuICAgICAgICAgIHJnLmZpbGxTdHlsZShjb2wsIDAuOTQpO1xuICAgICAgICAgIHJnLmZpbGxDaXJjbGUoc3RheVJiLmN4LCBzdGF5UmIuY3ksIDUuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmF3Um91dGVQYXRoKHJnLCBjaC5yb3V0ZSwgMHgzOWZmMTQsIDAuOTUsIDMuNiwgMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Um91dGVQYXRoKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICByb3V0ZTogUm9vbUlkW10sXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIGxpbmVXaWR0aDogbnVtYmVyLFxuICAgIG9mZnNldDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBpZiAocm91dGUubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGcubGluZVN0eWxlKGxpbmVXaWR0aCwgY29sb3IsIGFscGhhKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcm91dGUubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCByMSA9IHRoaXMucm9vbUJvdW5kcy5nZXQocm91dGVbaV0pO1xuICAgICAgY29uc3QgcjIgPSB0aGlzLnJvb21Cb3VuZHMuZ2V0KHJvdXRlW2kgKyAxXSk7XG4gICAgICBpZiAoIXIxIHx8ICFyMikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGhvcml6b250YWwgPSBNYXRoLmFicyhyMS5jeSAtIHIyLmN5KSA8IDE7XG4gICAgICBjb25zdCBveCA9IGhvcml6b250YWwgPyAwIDogb2Zmc2V0O1xuICAgICAgY29uc3Qgb3kgPSBob3Jpem9udGFsID8gb2Zmc2V0IDogMDtcblxuICAgICAgY29uc3QgeDEgPSByMS5jeCArIG94O1xuICAgICAgY29uc3QgeTEgPSByMS5jeSArIG95O1xuICAgICAgY29uc3QgeDIgPSByMi5jeCArIG94O1xuICAgICAgY29uc3QgeTIgPSByMi5jeSArIG95O1xuXG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIHgxLCB5MSwgeDIsIHkyLCA4LCA2KTtcblxuICAgICAgLy8gQXJyb3doZWFkIG5lYXIgc2VnbWVudCBlbmRcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih5MiAtIHkxLCB4MiAtIHgxKTtcbiAgICAgIGNvbnN0IGF4ID0geDEgKyAoeDIgLSB4MSkgKiAwLjYyO1xuICAgICAgY29uc3QgYXkgPSB5MSArICh5MiAtIHkxKSAqIDAuNjI7XG4gICAgICBjb25zdCBhaCA9IE1hdGgubWF4KDYsIGxpbmVXaWR0aCAqIDIuNCk7XG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsVHJpYW5nbGUoXG4gICAgICAgIGF4ICsgTWF0aC5jb3MoYW5nbGUpICogYWgsXG4gICAgICAgIGF5ICsgTWF0aC5zaW4oYW5nbGUpICogYWgsXG4gICAgICAgIGF4ICsgTWF0aC5jb3MoYW5nbGUgKyAyLjQpICogYWggKiAwLjc1LFxuICAgICAgICBheSArIE1hdGguc2luKGFuZ2xlICsgMi40KSAqIGFoICogMC43NSxcbiAgICAgICAgYXggKyBNYXRoLmNvcyhhbmdsZSAtIDIuNCkgKiBhaCAqIDAuNzUsXG4gICAgICAgIGF5ICsgTWF0aC5zaW4oYW5nbGUgLSAyLjQpICogYWggKiAwLjc1LFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgbWFya2VyIGNpcmNsZSBhdCBkZXN0aW5hdGlvbiByb29tXG4gICAgY29uc3QgZGVzdCA9IHRoaXMucm9vbUJvdW5kcy5nZXQocm91dGVbcm91dGUubGVuZ3RoIC0gMV0pO1xuICAgIGlmIChkZXN0KSB7XG4gICAgICBjb25zdCBveCA9IG9mZnNldDtcbiAgICAgIGNvbnN0IG95ID0gb2Zmc2V0O1xuICAgICAgZy5maWxsU3R5bGUoY29sb3IsIGFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShkZXN0LmN4ICsgb3gsIGRlc3QuY3kgKyBveSwgTWF0aC5tYXgoNCwgbGluZVdpZHRoICogMS40KSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBkYXNoTGVuOiBudW1iZXIsXG4gICAgZ2FwTGVuOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoZGlzdCA8IDEpIHJldHVybjtcbiAgICBjb25zdCB1eCA9IGR4IC8gZGlzdDtcbiAgICBjb25zdCB1eSA9IGR5IC8gZGlzdDtcbiAgICBsZXQgcG9zID0gMDtcbiAgICB3aGlsZSAocG9zIDwgZGlzdCkge1xuICAgICAgY29uc3QgZW5kID0gTWF0aC5taW4ocG9zICsgZGFzaExlbiwgZGlzdCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgxICsgdXggKiBwb3MsIHkxICsgdXkgKiBwb3MsIHgxICsgdXggKiBlbmQsIHkxICsgdXkgKiBlbmQpO1xuICAgICAgcG9zICs9IGRhc2hMZW4gKyBnYXBMZW47XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcihcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHBvaW50czogbnVtYmVyLFxuICAgIG91dGVyUjogbnVtYmVyLFxuICAgIGlubmVyUjogbnVtYmVyLFxuICAgIGZpbGxDb2w6IG51bWJlcixcbiAgICBzdHJva2VDb2w6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29vcmRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBvaW50cyAqIDI7IGkrKykge1xuICAgICAgY29uc3QgciA9IGkgJSAyID09PSAwID8gb3V0ZXJSIDogaW5uZXJSO1xuICAgICAgY29uc3QgYW5nbGUgPSAoaSAqIE1hdGguUEkpIC8gcG9pbnRzIC0gTWF0aC5QSSAvIDI7XG4gICAgICBjb29yZHMucHVzaChuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjeCArIE1hdGguY29zKGFuZ2xlKSAqIHIsIGN5ICsgTWF0aC5zaW4oYW5nbGUpICogcikpO1xuICAgIH1cbiAgICBnLmZpbGxTdHlsZShmaWxsQ29sLCAxKTtcbiAgICBnLmZpbGxQb2ludHMoY29vcmRzLCB0cnVlKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIHN0cm9rZUNvbCwgMC45KTtcbiAgICBnLnN0cm9rZVBvaW50cyhjb29yZHMsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWluZUljb24oXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIC8vIDggcmFkaWFsIG5lb24teWVsbG93IHNwaWtlc1xuICAgIGNvbnN0IHNwaWtlU3Ryb2tlID0gTWF0aC5tYXgoMS42LCByICogMC4yNCk7XG4gICAgZy5saW5lU3R5bGUoc3Bpa2VTdHJva2UsIDB4ZmZlMDQ3LCAxKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgIGcubGluZUJldHdlZW4oXG4gICAgICAgIGN4ICsgTWF0aC5jb3MoYW5nbGUpICogKHIgKiAwLjQ4KSxcbiAgICAgICAgY3kgKyBNYXRoLnNpbihhbmdsZSkgKiAociAqIDAuNDgpLFxuICAgICAgICBjeCArIE1hdGguY29zKGFuZ2xlKSAqIChyICogMS4xNiksXG4gICAgICAgIGN5ICsgTWF0aC5zaW4oYW5nbGUpICogKHIgKiAxLjE2KSxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgZ29sZGVuLWFtYmVyIG1pbmUgc3BoZXJlIHdpdGggYnJpZ2h0IHllbGxvdyByaW1cbiAgICBnLmZpbGxTdHlsZSgweGZmYjcwMywgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgciAqIDAuNjgpO1xuICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDEuMiwgciAqIDAuMTYpLCAweGZmZjU5ZCwgMC45OCk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogMC42OCk7XG5cbiAgICAvLyBIaWdoLWNvbnRyYXN0IGRhcmsgY29yZSB3aXRoIGdsb3dpbmcgY2VudGVyIGhhemFyZCBleWVcbiAgICBnLmZpbGxTdHlsZSgweDI0MTYwMiwgMC45Nik7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgciAqIDAuMzQpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZlMDQ3LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCByICogMC4xOCk7XG5cbiAgICAvLyBTcGVjdWxhciBoaWdobGlnaHQgZG90XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4IC0gciAqIDAuMjQsIGN5IC0gciAqIDAuMjQsIE1hdGgubWF4KDEuMSwgciAqIDAuMTIpKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVsc2VSb2FkRWZmZWN0KGtleTogUm9hZEtleSwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJiID0gdGhpcy5yb2FkQm91bmRzLmdldChrZXkpO1xuICAgIGlmICghcmIpIHJldHVybjtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuY2lyY2xlKHJiLmN4LCByYi5jeSwgOCwgY29sb3IsIDAuNTUpLnNldERlcHRoKDE0KTtcbiAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgcmFkaXVzOiAzMCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdWxzZVJvb21FZmZlY3Qocm9vbTogUm9vbUlkLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmIgPSB0aGlzLnJvb21Cb3VuZHMuZ2V0KHJvb20pO1xuICAgIGlmICghcmIpIHJldHVybjtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUocmIuY3gsIHJiLmN5LCByYi5zaXplLCByYi5zaXplKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIGNvbG9yLCAwLjkpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuICAgIGNvbnN0IHR3ID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZVg6IDEuMTIsXG4gICAgICBzY2FsZVk6IDEuMTIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAzNjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKHR3KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Ib3BTcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gNCArIE1hdGgucmFuZG9tKCkgKiAwLjc7XG4gICAgICBjb25zdCBkaXN0ID0gMTAgKyBNYXRoLnJhbmRvbSgpICogMTA7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSArIDEwLCAyLjUgKyBNYXRoLnJhbmRvbSgpICogMS41LCBjb2xvciwgMC44NSkuc2V0RGVwdGgoNyk7XG4gICAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyAxMCArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QgKiAwLjU1LFxuICAgICAgICBzY2FsZTogMC4xLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheUplbGx5TGFuZEJvdW5jZSh2aXM6IENoYXJWaXN1YWwsIG9uRG9uZT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB2aXMuaXNBbmltYXRpbmcgPSB0cnVlO1xuICAgIGNvbnN0IGJhc2UgPSB2aXMuYmFzZVNjYWxlO1xuICAgIGNvbnN0IHR3ID0gdGhpcy50d2VlbnMuYWRkQ291bnRlcih7XG4gICAgICBmcm9tOiAwLFxuICAgICAgdG86IDEsXG4gICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgb25VcGRhdGU6ICh0d2VlbikgPT4ge1xuICAgICAgICBpZiAoIXZpcy5zcHJpdGUuYWN0aXZlKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHAgPSB0d2Vlbi5nZXRWYWx1ZSgpID8/IDA7XG4gICAgICAgIC8vIERhbXBlZCBzcHJpbmcgb3NjaWxsYXRpb24gKFwiXHUzMDc3XHUzMDhCXHUzMDhCXHUzMDkzXCIpXG4gICAgICAgIGNvbnN0IGRhbXAgPSBNYXRoLmV4cCgtNC41ICogcCkgKiBNYXRoLmNvcyhwICogTWF0aC5QSSAqIDIuNSk7XG4gICAgICAgIGNvbnN0IHN4ID0gYmFzZSAqICgxICsgMC4yNCAqIGRhbXApO1xuICAgICAgICBjb25zdCBzeSA9IGJhc2UgKiAoMSAtIDAuMjIgKiBkYW1wKTtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZShzeCwgc3kpO1xuICAgICAgICB2aXMuc3ByaXRlLnNldFkoTWF0aC5tYXgoMCwgNiAqIGRhbXApKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHZpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgICAgICBpZiAodmlzLnNwcml0ZS5hY3RpdmUpIHtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKHZpcy5iYXNlU2NhbGUpLnNldFkoMCkuc2V0QW5nbGUoMCk7XG4gICAgICAgIH1cbiAgICAgICAgb25Eb25lPy4oKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gICAgdGhpcy5hY3RpdmVUd2VlbnMucHVzaCh0dyk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlKZWxseUhvcChcbiAgICB2aXM6IENoYXJWaXN1YWwsXG4gICAgc3RhcnRYOiBudW1iZXIsXG4gICAgc3RhcnRZOiBudW1iZXIsXG4gICAgZW5kWDogbnVtYmVyLFxuICAgIGVuZFk6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHNwYXJrbGVDb2xvcjogbnVtYmVyLFxuICAgIG9uQ29tcGxldGU6ICgpID0+IHZvaWQsXG4gICk6IHZvaWQge1xuICAgIHZpcy5pc0FuaW1hdGluZyA9IHRydWU7XG4gICAgY29uc3QgYmFzZSA9IHZpcy5iYXNlU2NhbGU7XG4gICAgY29uc3QgZGlyU2lnbiA9IGVuZFggPT09IHN0YXJ0WCA/IDAgOiBlbmRYID4gc3RhcnRYID8gMSA6IC0xO1xuICAgIGNvbnN0IGFyY0hlaWdodCA9IE1hdGgubWF4KDIwLCB0aGlzLnJvb21TaXplICogMC4yKTtcbiAgICBjb25zdCBiYXNlU2hhZG93U1ggPSBiYXNlICogMy4xO1xuICAgIGNvbnN0IGJhc2VTaGFkb3dTWSA9IGJhc2UgKiAyLjc7XG5cbiAgICB0aGlzLnNwYXduSG9wU3BhcmtsZXMoc3RhcnRYLCBzdGFydFksIHNwYXJrbGVDb2xvcik7XG5cbiAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZENvdW50ZXIoe1xuICAgICAgZnJvbTogMCxcbiAgICAgIHRvOiAxLFxuICAgICAgZHVyYXRpb24sXG4gICAgICBvblVwZGF0ZTogKHR3ZWVuKSA9PiB7XG4gICAgICAgIGlmICghdmlzLmNvbnRhaW5lci5hY3RpdmUgfHwgIXZpcy5zcHJpdGUuYWN0aXZlKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHQgPSB0d2Vlbi5nZXRWYWx1ZSgpID8/IDA7XG5cbiAgICAgICAgaWYgKHQgPCAwLjE2KSB7XG4gICAgICAgICAgLy8gQW50aWNpcGF0aW9uIHNxdWFzaCBiZWZvcmUgbGVhcFxuICAgICAgICAgIGNvbnN0IHAgPSBNYXRoLnNpbigodCAvIDAuMTYpICogTWF0aC5QSSAqIDAuNSk7XG4gICAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzdGFydFgsIHN0YXJ0WSk7XG4gICAgICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZShiYXNlICogKDEgKyAwLjI0ICogcCksIGJhc2UgKiAoMSAtIDAuMjIgKiBwKSk7XG4gICAgICAgICAgdmlzLnNwcml0ZS5zZXRZKDUgKiBwKTtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldEFuZ2xlKC1kaXJTaWduICogNCAqIHApO1xuICAgICAgICAgIHZpcy5zaGFkb3cuc2V0U2NhbGUoYmFzZVNoYWRvd1NYICogKDEgKyAwLjE0ICogcCksIGJhc2VTaGFkb3dTWSAqICgxICsgMC4xICogcCkpO1xuICAgICAgICB9IGVsc2UgaWYgKHQgPCAwLjg2KSB7XG4gICAgICAgICAgLy8gQm91bmN5IHBhcmFib2xpYyBhaXJib3JuZSBsZWFwIHdpdGggc3RyZXRjaCArIGxlYW5cbiAgICAgICAgICBjb25zdCB1ID0gKHQgLSAwLjE2KSAvIDAuNztcbiAgICAgICAgICBjb25zdCBlYXNlVSA9IHUgPCAwLjUgPyAyICogdSAqIHUgOiAxIC0gTWF0aC5wb3coLTIgKiB1ICsgMiwgMikgLyAyO1xuICAgICAgICAgIGNvbnN0IGFyYyA9IE1hdGguc2luKE1hdGguUEkgKiB1KSAqIGFyY0hlaWdodDtcbiAgICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WCwgZW5kWCwgZWFzZVUpLFxuICAgICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgZW5kWSwgZWFzZVUpLFxuICAgICAgICAgICk7XG4gICAgICAgICAgdmlzLnNwcml0ZS5zZXRZKC1hcmMpO1xuXG4gICAgICAgICAgLy8gVGFsbCBzdHJldGNoIG5lYXIgdGFrZW9mZiAmIGxhbmRpbmcsIHNsaWdodGx5IHJvdW5kZXIgYXQgYXBleFxuICAgICAgICAgIGNvbnN0IHN0cmV0Y2ggPSBNYXRoLmFicyhNYXRoLmNvcyhNYXRoLlBJICogdSkpICogMC4yMjtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKGJhc2UgKiAoMSAtIHN0cmV0Y2ggKiAwLjc1KSwgYmFzZSAqICgxICsgc3RyZXRjaCkpO1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0QW5nbGUoZGlyU2lnbiAqIE1hdGguc2luKE1hdGguUEkgKiB1KSAqIDkpO1xuXG4gICAgICAgICAgY29uc3QgaGVpZ2h0RnJhYyA9IE1hdGguc2luKE1hdGguUEkgKiB1KTtcbiAgICAgICAgICB2aXMuc2hhZG93LnNldFNjYWxlKFxuICAgICAgICAgICAgYmFzZVNoYWRvd1NYICogKDEgLSAwLjM0ICogaGVpZ2h0RnJhYyksXG4gICAgICAgICAgICBiYXNlU2hhZG93U1kgKiAoMSAtIDAuMzQgKiBoZWlnaHRGcmFjKSxcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIExhbmRpbmcgaW1wYWN0IHNxdWFzaCAoXCJcdTMwNzdcdTMwOEJcdTMwOTNcIilcbiAgICAgICAgICBjb25zdCB2ID0gKHQgLSAwLjg2KSAvIDAuMTQ7XG4gICAgICAgICAgY29uc3QgaW1wYWN0ID0gTWF0aC5zaW4odiAqIE1hdGguUEkpO1xuICAgICAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24oZW5kWCwgZW5kWSk7XG4gICAgICAgICAgdmlzLnNwcml0ZS5zZXRZKDQgKiBpbXBhY3QpO1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUoYmFzZSAqICgxICsgMC4yNiAqIGltcGFjdCksIGJhc2UgKiAoMSAtIDAuMjQgKiBpbXBhY3QpKTtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldEFuZ2xlKDApO1xuICAgICAgICAgIHZpcy5zaGFkb3cuc2V0U2NhbGUoYmFzZVNoYWRvd1NYICogKDEgKyAwLjE2ICogaW1wYWN0KSwgYmFzZVNoYWRvd1NZICogKDEgKyAwLjEgKiBpbXBhY3QpKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgaWYgKHZpcy5jb250YWluZXIuYWN0aXZlICYmIHZpcy5zcHJpdGUuYWN0aXZlKSB7XG4gICAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihlbmRYLCBlbmRZKTtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKGJhc2UpLnNldFkoMCkuc2V0QW5nbGUoMCk7XG4gICAgICAgICAgdmlzLnNoYWRvdy5zZXRTY2FsZShiYXNlU2hhZG93U1gsIGJhc2VTaGFkb3dTWSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkhvcFNwYXJrbGVzKGVuZFgsIGVuZFksIHNwYXJrbGVDb2xvcik7XG4gICAgICAgIH1cbiAgICAgICAgdmlzLmlzQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgICAgIG9uQ29tcGxldGUoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gICAgdGhpcy5hY3RpdmVUd2VlbnMucHVzaCh0dyk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlNb3ZlbWVudEFuaW1hdGlvbihwbGFuOiBNb3ZlbWVudFBsYW4sIG9uQ29tcGxldGU6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnJlZnJlc2hDaGFyYWN0ZXJJbmRpY2F0b3JzKCk7XG4gICAgdGhpcy51cGRhdGVBbGVydEhvdmVyVG9vbHRpcCgpO1xuXG4gICAgLy8gQW5pbWF0ZSBhbGwgSHVtYW5zIGFuZCBBbGllbnMgc2ltdWx0YW5lb3VzbHkgaG9wLWJ5LWhvcCBmb3IgY3Jpc3AsIHNuYXBweSB0ZW1wb1xuICAgIGNvbnN0IG1heEh1bWFuSG9wcyA9IHBsYW4uaHVtYW5QbGFucy5yZWR1Y2UoKG0sIHApID0+IE1hdGgubWF4KG0sIHAuc3RlcHMubGVuZ3RoKSwgMCk7XG4gICAgY29uc3QgbWF4QWxpZW5Ib3BzID0gcGxhbi5hbGllblBsYW5zLnJlZHVjZSgobSwgcCkgPT4gTWF0aC5tYXgobSwgcC5zdGVwcy5sZW5ndGgpLCAwKTtcbiAgICBjb25zdCBtYXhIb3BzID0gTWF0aC5tYXgobWF4SHVtYW5Ib3BzLCBtYXhBbGllbkhvcHMpO1xuXG4gICAgY29uc3QgcnVuU2ltdWx0YW5lb3VzSG9wID0gKGhvcElkeDogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0Rlc3Ryb3llZCkgcmV0dXJuO1xuICAgICAgaWYgKGhvcElkeCA+PSBtYXhIb3BzKSB7XG4gICAgICAgIC8vIEhpZGUgYW55IHJlbWFpbmluZyBhbGllbiBvcmRlciBiYWRnZXMgYW5kIHNldHRsZSBmaW5hbCByb29tIHNsb3RzIHNtb290aGx5IGJlZm9yZSBSZXN1bHQgUGhhc2VcbiAgICAgICAgZm9yIChjb25zdCBhcCBvZiBwbGFuLmFsaWVuUGxhbnMpIHtcbiAgICAgICAgICBjb25zdCB2aXMgPSB0aGlzLmNoYXJWaXN1YWxzLmdldChhcC5jaGFySWQpO1xuICAgICAgICAgIGlmICh2aXMpIHZpcy5vcmRlckJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMubGF5b3V0Q2hhcmFjdGVyc0FuaW1hdGVkKCgpID0+IHtcbiAgICAgICAgICBvbkNvbXBsZXRlKCk7XG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGFjdGl2ZUh1bWFucyA9IHBsYW4uaHVtYW5QbGFucy5maWx0ZXIoKGhwKSA9PiBob3BJZHggPCBocC5zdGVwcy5sZW5ndGgpO1xuICAgICAgY29uc3QgYWN0aXZlQWxpZW5zID0gcGxhbi5hbGllblBsYW5zLmZpbHRlcigoYXApID0+IGhvcElkeCA8IGFwLnN0ZXBzLmxlbmd0aCk7XG4gICAgICBjb25zdCB0b3RhbEFjdGl2ZSA9IGFjdGl2ZUh1bWFucy5sZW5ndGggKyBhY3RpdmVBbGllbnMubGVuZ3RoO1xuXG4gICAgICBpZiAodG90YWxBY3RpdmUgPT09IDApIHtcbiAgICAgICAgcnVuU2ltdWx0YW5lb3VzSG9wKGhvcElkeCArIDEpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnaG9wJyk7XG4gICAgICBsZXQgZmluaXNoZWQgPSAwO1xuICAgICAgY29uc3QgaG9wRHVyYXRpb24gPSAzMDA7XG4gICAgICBjb25zdCBvbkFjdG9yRG9uZSA9ICgpID0+IHtcbiAgICAgICAgZmluaXNoZWQrKztcbiAgICAgICAgaWYgKGZpbmlzaGVkID49IHRvdGFsQWN0aXZlKSB7XG4gICAgICAgICAgcnVuU2ltdWx0YW5lb3VzSG9wKGhvcElkeCArIDEpO1xuICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICAvLyAxLiBMYXVuY2ggYWxsIGFjdGl2ZSBodW1hbiBob3BzIGZvciB0aGlzIHN0ZXBcbiAgICAgIGZvciAoY29uc3QgaHAgb2YgYWN0aXZlSHVtYW5zKSB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBocC5zdGVwc1tob3BJZHhdO1xuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLmNoYXJWaXN1YWxzLmdldChocC5jaGFySWQpO1xuICAgICAgICBjb25zdCBjaCA9IHRoaXMucHV6emxlU3RhdGUuY2hhcmFjdGVycy5maW5kKChjKSA9PiBjLmlkID09PSBocC5jaGFySWQpO1xuICAgICAgICBjb25zdCBmcm9tUmIgPSB0aGlzLnJvb21Cb3VuZHMuZ2V0KHN0ZXAuZnJvbSkhO1xuICAgICAgICBjb25zdCB0b1JiID0gdGhpcy5yb29tQm91bmRzLmdldChzdGVwLnRvKSE7XG5cbiAgICAgICAgaWYgKCF2aXMpIHtcbiAgICAgICAgICBvbkFjdG9yRG9uZSgpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc3RhcnRYID0gdmlzLmNvbnRhaW5lci54O1xuICAgICAgICBjb25zdCBzdGFydFkgPSB2aXMuY29udGFpbmVyLnk7XG5cbiAgICAgICAgaWYgKHN0ZXAuYmxvY2tlZCkge1xuICAgICAgICAgIGNvbnN0IHJvYWQgPSB0aGlzLnJvYWRCb3VuZHMuZ2V0KHJvYWRLZXkoc3RlcC5mcm9tLCBzdGVwLnRvKSkhO1xuICAgICAgICAgIGNvbnN0IGJ1bXBYID0gKHN0YXJ0WCArIHJvYWQuY3gpIC8gMjtcbiAgICAgICAgICBjb25zdCBidW1wWSA9IChzdGFydFkgKyByb2FkLmN5KSAvIDI7XG4gICAgICAgICAgY29uc3QgYmFzZSA9IHZpcy5iYXNlU2NhbGU7XG4gICAgICAgICAgdmlzLmlzQW5pbWF0aW5nID0gdHJ1ZTtcblxuICAgICAgICAgIGxldCBib25rZWQgPSBmYWxzZTtcbiAgICAgICAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZENvdW50ZXIoe1xuICAgICAgICAgICAgZnJvbTogMCxcbiAgICAgICAgICAgIHRvOiAxLFxuICAgICAgICAgICAgZHVyYXRpb246IGhvcER1cmF0aW9uLFxuICAgICAgICAgICAgb25VcGRhdGU6ICh0d2VlbikgPT4ge1xuICAgICAgICAgICAgICBjb25zdCB0ID0gdHdlZW4uZ2V0VmFsdWUoKSA/PyAwO1xuICAgICAgICAgICAgICBpZiAodCA8IDAuNDQpIHtcbiAgICAgICAgICAgICAgICBjb25zdCBwID0gdCAvIDAuNDQ7XG4gICAgICAgICAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFgsIGJ1bXBYLCBwKSxcbiAgICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFksIGJ1bXBZLCBwKSxcbiAgICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0WSgtTWF0aC5zaW4oTWF0aC5QSSAqIHApICogMTQpO1xuICAgICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUoYmFzZSAqICgxIC0gMC4xMiAqIHApLCBiYXNlICogKDEgKyAwLjE0ICogcCkpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIGlmICghYm9ua2VkKSB7XG4gICAgICAgICAgICAgICAgICBib25rZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib25rJyk7XG4gICAgICAgICAgICAgICAgICB0aGlzLnB1bHNlUm9hZEVmZmVjdChyb2FkLmtleSwgMHhmZmI3MDMpO1xuICAgICAgICAgICAgICAgICAgaWYgKGNoKSB7XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHNoZWV0ID0gY2guYWxlcnRlZCA/ICdodW1hbnNfYWxlcnQnIDogJ2h1bWFuc19wYXN0ZWwnO1xuICAgICAgICAgICAgICAgICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUoc2hlZXQsIDEpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBjb25zdCBwID0gKHQgLSAwLjQ0KSAvIDAuNTY7XG4gICAgICAgICAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihidW1wWCwgZnJvbVJiLmN4LCBwKSxcbiAgICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihidW1wWSwgZnJvbVJiLmN5ICsgdGhpcy5yb29tU2l6ZSAqIDAuMDgsIHApLFxuICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRZKC1NYXRoLnNpbihNYXRoLlBJICogcCkgKiAxMSk7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3F1aXNoID0gTWF0aC5leHAoLTUgKiBwKSAqIE1hdGguY29zKHAgKiBNYXRoLlBJICogMik7XG4gICAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZShiYXNlICogKDEgLSAwLjI0ICogc3F1aXNoKSwgYmFzZSAqICgxICsgMC4yNiAqIHNxdWlzaCkpO1xuICAgICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0QW5nbGUoMTIgKiBNYXRoLnNpbihwICogTWF0aC5QSSAqIDIpICogKDEgLSBwKSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICAgIHZpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgICAgICAgICAgICBpZiAoY2gpIHtcbiAgICAgICAgICAgICAgICBjb25zdCB7IGtleSwgZnJhbWUgfSA9IHRoaXMuZ2V0Q2hhclRleHR1cmVBbmRGcmFtZShjaCwgdmlzLnZhcmlhbnRJbmRleCk7XG4gICAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRUZXh0dXJlKGtleSwgZnJhbWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUodmlzLmJhc2VTY2FsZSkuc2V0WSgwKS5zZXRBbmdsZSgwKTtcbiAgICAgICAgICAgICAgdGhpcy5wbGF5SmVsbHlMYW5kQm91bmNlKHZpcyk7XG4gICAgICAgICAgICAgIG9uQWN0b3JEb25lKCk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGVuZFggPSB0b1JiLmN4O1xuICAgICAgICAgIGNvbnN0IGVuZFkgPSB0b1JiLmN5ICsgdGhpcy5yb29tU2l6ZSAqIDAuMDg7XG4gICAgICAgICAgY29uc3Qgc3BhcmtsZUNvbCA9IGNoPy5hbGVydGVkID8gMHhmZjRkOGQgOiAweDZmZmZlOTtcbiAgICAgICAgICBsZXQgcGxhY2VkVHJhcE1pZEhvcCA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzdGVwLnBsYWNlZFRyYXBPbikge1xuICAgICAgICAgICAgY29uc3QgdHJhcEtleSA9IHN0ZXAucGxhY2VkVHJhcE9uO1xuICAgICAgICAgICAgY29uc3QgdG0gPSB0aGlzLnRpbWUuZGVsYXllZENhbGwoTWF0aC5yb3VuZChob3BEdXJhdGlvbiAqIDAuNDUpLCAoKSA9PiB7XG4gICAgICAgICAgICAgIGlmICh0aGlzLmlzRGVzdHJveWVkIHx8IHBsYWNlZFRyYXBNaWRIb3ApIHJldHVybjtcbiAgICAgICAgICAgICAgcGxhY2VkVHJhcE1pZEhvcCA9IHRydWU7XG4gICAgICAgICAgICAgIHRoaXMudmlzdWFsVHJhcHNPdmVycmlkZT8uYWRkKHRyYXBLZXkpO1xuICAgICAgICAgICAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gICAgICAgICAgICAgIHRoaXMucHVsc2VSb2FkRWZmZWN0KHRyYXBLZXksIDB4ZmZlMDQ3KTtcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgdGhpcy5yZXN1bHRUaW1lcnMucHVzaCh0bSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMucGxheUplbGx5SG9wKHZpcywgc3RhcnRYLCBzdGFydFksIGVuZFgsIGVuZFksIGhvcER1cmF0aW9uLCBzcGFya2xlQ29sLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoc3RlcC5wbGFjZWRUcmFwT24gJiYgIXBsYWNlZFRyYXBNaWRIb3ApIHtcbiAgICAgICAgICAgICAgcGxhY2VkVHJhcE1pZEhvcCA9IHRydWU7XG4gICAgICAgICAgICAgIHRoaXMudmlzdWFsVHJhcHNPdmVycmlkZT8uYWRkKHN0ZXAucGxhY2VkVHJhcE9uKTtcbiAgICAgICAgICAgICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICAgICAgICAgICAgICB0aGlzLnB1bHNlUm9hZEVmZmVjdChzdGVwLnBsYWNlZFRyYXBPbiwgMHhmZmUwNDcpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGhvcElkeCArIDEgPj0gaHAuc3RlcHMubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIHRoaXMucGxheUplbGx5TGFuZEJvdW5jZSh2aXMpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgb25BY3RvckRvbmUoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyAyLiBMYXVuY2ggYWxsIGFjdGl2ZSBhbGllbiBob3BzIGZvciB0aGUgc2FtZSBzdGVwIHNpbXVsdGFuZW91c2x5XG4gICAgICBmb3IgKGNvbnN0IGFwIG9mIGFjdGl2ZUFsaWVucykge1xuICAgICAgICBjb25zdCBzdGVwID0gYXAuc3RlcHNbaG9wSWR4XTtcbiAgICAgICAgY29uc3QgdmlzID0gdGhpcy5jaGFyVmlzdWFscy5nZXQoYXAuY2hhcklkKTtcbiAgICAgICAgaWYgKCF2aXMpIHtcbiAgICAgICAgICBvbkFjdG9yRG9uZSgpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgdmlzLm9yZGVyQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgICAgY29uc3QgZnJvbVJiID0gdGhpcy5yb29tQm91bmRzLmdldChzdGVwLmZyb20pITtcbiAgICAgICAgY29uc3QgdG9SYiA9IHRoaXMucm9vbUJvdW5kcy5nZXQoc3RlcC50bykhO1xuICAgICAgICBjb25zdCBzdGFydFggPSB2aXMuY29udGFpbmVyLng7XG4gICAgICAgIGNvbnN0IHN0YXJ0WSA9IHZpcy5jb250YWluZXIueTtcblxuICAgICAgICBpZiAoc3RlcC5ibG9ja2VkKSB7XG4gICAgICAgICAgY29uc3Qgcm9hZCA9IHRoaXMucm9hZEJvdW5kcy5nZXQocm9hZEtleShzdGVwLmZyb20sIHN0ZXAudG8pKSE7XG4gICAgICAgICAgY29uc3QgYnVtcFggPSAoc3RhcnRYICsgcm9hZC5jeCkgLyAyO1xuICAgICAgICAgIGNvbnN0IGJ1bXBZID0gKHN0YXJ0WSArIHJvYWQuY3kpIC8gMjtcbiAgICAgICAgICBjb25zdCBiYXNlID0gdmlzLmJhc2VTY2FsZTtcbiAgICAgICAgICB2aXMuaXNBbmltYXRpbmcgPSB0cnVlO1xuXG4gICAgICAgICAgbGV0IGJvbmtlZCA9IGZhbHNlO1xuICAgICAgICAgIGNvbnN0IHR3ID0gdGhpcy50d2VlbnMuYWRkQ291bnRlcih7XG4gICAgICAgICAgICBmcm9tOiAwLFxuICAgICAgICAgICAgdG86IDEsXG4gICAgICAgICAgICBkdXJhdGlvbjogaG9wRHVyYXRpb24sXG4gICAgICAgICAgICBvblVwZGF0ZTogKHR3ZWVuKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IHQgPSB0d2Vlbi5nZXRWYWx1ZSgpID8/IDA7XG4gICAgICAgICAgICAgIGlmICh0IDwgMC40NCkge1xuICAgICAgICAgICAgICAgIGNvbnN0IHAgPSB0IC8gMC40NDtcbiAgICAgICAgICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICAgICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WCwgYnVtcFgsIHApLFxuICAgICAgICAgICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgYnVtcFksIHApLFxuICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRZKC1NYXRoLnNpbihNYXRoLlBJICogcCkgKiAxNCk7XG4gICAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZShiYXNlICogKDEgLSAwLjEyICogcCksIGJhc2UgKiAoMSArIDAuMTQgKiBwKSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgaWYgKCFib25rZWQpIHtcbiAgICAgICAgICAgICAgICAgIGJvbmtlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JvbmsnKTtcbiAgICAgICAgICAgICAgICAgIHRoaXMucHVsc2VSb2FkRWZmZWN0KHJvYWQua2V5LCAweGZmYjcwMyk7XG4gICAgICAgICAgICAgICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUoJ2FsaWVucycsIDEpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBjb25zdCBwID0gKHQgLSAwLjQ0KSAvIDAuNTY7XG4gICAgICAgICAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihidW1wWCwgZnJvbVJiLmN4LCBwKSxcbiAgICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihidW1wWSwgZnJvbVJiLmN5ICsgdGhpcy5yb29tU2l6ZSAqIDAuMDgsIHApLFxuICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRZKC1NYXRoLnNpbihNYXRoLlBJICogcCkgKiAxMSk7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3F1aXNoID0gTWF0aC5leHAoLTUgKiBwKSAqIE1hdGguY29zKHAgKiBNYXRoLlBJICogMik7XG4gICAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZShiYXNlICogKDEgLSAwLjI0ICogc3F1aXNoKSwgYmFzZSAqICgxICsgMC4yNiAqIHNxdWlzaCkpO1xuICAgICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0QW5nbGUoMTIgKiBNYXRoLnNpbihwICogTWF0aC5QSSAqIDIpICogKDEgLSBwKSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICAgIHZpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgICAgICAgICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUoJ2FsaWVucycsIHZpcy52YXJpYW50SW5kZXggJSA0KTtcbiAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZSh2aXMuYmFzZVNjYWxlKS5zZXRZKDApLnNldEFuZ2xlKDApO1xuICAgICAgICAgICAgICB0aGlzLnBsYXlKZWxseUxhbmRCb3VuY2UodmlzKTtcbiAgICAgICAgICAgICAgb25BY3RvckRvbmUoKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5hY3RpdmVUd2VlbnMucHVzaCh0dyk7XG4gICAgICAgIH0gZWxzZSBpZiAoc3RlcC50cmlnZ2VyZWRUcmFwT24pIHtcbiAgICAgICAgICBjb25zdCB0cmlnZ2VyZWRLZXkgPSBzdGVwLnRyaWdnZXJlZFRyYXBPbjtcbiAgICAgICAgICBjb25zdCByb2FkID0gdGhpcy5yb2FkQm91bmRzLmdldCh0cmlnZ2VyZWRLZXkpITtcbiAgICAgICAgICB2aXMuaXNBbmltYXRpbmcgPSB0cnVlO1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0VGV4dHVyZSgnYWxpZW5zJywgMSk7XG4gICAgICAgICAgY29uc3QgdHcgPSB0aGlzLnR3ZWVucy5hZGRDb3VudGVyKHtcbiAgICAgICAgICAgIGZyb206IDAsXG4gICAgICAgICAgICB0bzogMSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICAgICAgICBvblVwZGF0ZTogKHR3ZWVuKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IHQgPSB0d2Vlbi5nZXRWYWx1ZSgpID8/IDA7XG4gICAgICAgICAgICAgIGNvbnN0IGFyYyA9IE1hdGguc2luKE1hdGguUEkgKiB0KSAqIDE2O1xuICAgICAgICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFgsIHJvYWQuY3gsIHQpLFxuICAgICAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFksIHJvYWQuY3ksIHQpLFxuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgICB2aXMuc3ByaXRlLnNldFkoLWFyYyk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RyYXAnKTtcbiAgICAgICAgICAgICAgdGhpcy52aXN1YWxUcmFwc092ZXJyaWRlPy5kZWxldGUodHJpZ2dlcmVkS2V5KTtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3blRyYXBCdXJzdChyb2FkLmN4LCByb2FkLmN5KTtcbiAgICAgICAgICAgICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuXG4gICAgICAgICAgICAgIGNvbnN0IHZhbmlzaFR3ID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgICAgIHNjYWxlWDogMCxcbiAgICAgICAgICAgICAgICBzY2FsZVk6IDAsXG4gICAgICAgICAgICAgICAgYW5nbGU6IDM2MCxcbiAgICAgICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VJbicsXG4gICAgICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgdmlzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgICAgICAgICB0aGlzLmNoYXJWaXN1YWxzLmRlbGV0ZShhcC5jaGFySWQpO1xuICAgICAgICAgICAgICAgICAgb25BY3RvckRvbmUoKTtcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgdGhpcy5hY3RpdmVUd2VlbnMucHVzaCh2YW5pc2hUdyk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGVuZFggPSB0b1JiLmN4O1xuICAgICAgICAgIGNvbnN0IGVuZFkgPSB0b1JiLmN5ICsgdGhpcy5yb29tU2l6ZSAqIDAuMDg7XG4gICAgICAgICAgdmlzLnNwcml0ZS5zZXRUZXh0dXJlKCdhbGllbnMnLCAzKTtcbiAgICAgICAgICB0aGlzLnBsYXlKZWxseUhvcCh2aXMsIHN0YXJ0WCwgc3RhcnRZLCBlbmRYLCBlbmRZLCBob3BEdXJhdGlvbiwgMHg1Y2ZmMmUsICgpID0+IHtcbiAgICAgICAgICAgIGlmIChob3BJZHggKyAxID49IGFwLnN0ZXBzLmxlbmd0aCkge1xuICAgICAgICAgICAgICB2aXMub3JkZXJCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRUZXh0dXJlKCdhbGllbnMnLCB2aXMudmFyaWFudEluZGV4ICUgNCk7XG4gICAgICAgICAgICAgIHRoaXMucGxheUplbGx5TGFuZEJvdW5jZSh2aXMpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgb25BY3RvckRvbmUoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH07XG5cbiAgICBydW5TaW11bHRhbmVvdXNIb3AoMCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dENoYXJhY3RlcnNBbmltYXRlZChvbkNvbXBsZXRlOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgY29uc3QgbW92ZXM6IEFycmF5PHsgdmlzOiBDaGFyVmlzdWFsOyB4OiBudW1iZXI7IHk6IG51bWJlcjsgc2NhbGU6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAoY29uc3Qgcm9vbSBvZiBBTExfUk9PTVMpIHtcbiAgICAgIGNvbnN0IGNoYXJzID0gdGhpcy5wdXp6bGVTdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gYy5yb29tID09PSByb29tKTtcbiAgICAgIGNoYXJzLmZvckVhY2goKGNoLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgdmlzID0gdGhpcy5jaGFyVmlzdWFscy5nZXQoY2guaWQpO1xuICAgICAgICBpZiAoIXZpcykgcmV0dXJuO1xuICAgICAgICBjb25zdCBzbG90ID0gdGhpcy5jb21wdXRlUm9vbVNsb3Qocm9vbSwgaWR4LCBjaGFycy5sZW5ndGgpO1xuICAgICAgICB2aXMuc2xvdFggPSBzbG90Lng7XG4gICAgICAgIHZpcy5zbG90WSA9IHNsb3QueTtcbiAgICAgICAgdmlzLmJhc2VTY2FsZSA9IHNsb3Quc2NhbGU7XG4gICAgICAgIG1vdmVzLnB1c2goeyB2aXMsIHg6IHNsb3QueCwgeTogc2xvdC55LCBzY2FsZTogc2xvdC5zY2FsZSB9KTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChtb3Zlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIG9uQ29tcGxldGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBsZXQgZG9uZSA9IDA7XG4gICAgZm9yIChjb25zdCBtIG9mIG1vdmVzKSB7XG4gICAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IG0udmlzLmNvbnRhaW5lcixcbiAgICAgICAgeDogbS54LFxuICAgICAgICB5OiBtLnksXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgbS52aXMuc3ByaXRlLnNldFNjYWxlKG0uc2NhbGUpO1xuICAgICAgICAgIG0udmlzLnNoYWRvdy5zZXRQb3NpdGlvbigwLCBtLnNjYWxlICogMTA4KS5zZXRTY2FsZShtLnNjYWxlICogMy4xLCBtLnNjYWxlICogMi43KTtcbiAgICAgICAgICBkb25lKys7XG4gICAgICAgICAgaWYgKGRvbmUgPj0gbW92ZXMubGVuZ3RoKSBvbkNvbXBsZXRlKCk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25UcmFwQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAxMjtcbiAgICAgIGNvbnN0IGRpc3QgPSAyNiArIE1hdGgucmFuZG9tKCkgKiAyMDtcbiAgICAgIGNvbnN0IGNvbCA9IGkgJSAyID09PSAwID8gMHhmZmUwNDcgOiAweGZmNzdjODtcbiAgICAgIGNvbnN0IHN0YXIgPSB0aGlzLmFkZC5zdGFyKHgsIHksIDUsIDMsIDcuNSwgY29sLCAxKS5zZXREZXB0aCgxNik7XG4gICAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHN0YXIsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLlBJLFxuICAgICAgICBkdXJhdGlvbjogNDQwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHN0YXIuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKHR3KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFZpc2libGVTdGF0ZUZvclVJKCk6IFB1enpsZVN0YXRlIHtcbiAgICBpZiAodGhpcy5kZWZlcnJlZEJpcnRoQ2hhcklkcy5zaXplID09PSAwKSB7XG4gICAgICByZXR1cm4gdGhpcy5wdXp6bGVTdGF0ZTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIC4uLnRoaXMucHV6emxlU3RhdGUsXG4gICAgICBjaGFyYWN0ZXJzOiB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnMuZmlsdGVyKFxuICAgICAgICAoYykgPT4gIXRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuaGFzKGMuaWQpLFxuICAgICAgKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5UmVzdWx0QW5pbWF0aW9uKFxuICAgIHJlc3VsdDogUmVzdWx0T3V0Y29tZSxcbiAgICBwcmVSZXN1bHRBbGVydGVkOiBNYXA8c3RyaW5nLCBib29sZWFuPiA9IG5ldyBNYXAoKSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaGFzRXZlbnRzID1cbiAgICAgIHJlc3VsdC5pbnZhZGVkUm9vbXMubGVuZ3RoID4gMCB8fFxuICAgICAgcmVzdWx0LmJpcnRoUm9vbXMubGVuZ3RoID4gMCB8fFxuICAgICAgcmVzdWx0Lm5ld2x5QWxlcnRlZElkcy5sZW5ndGggPiAwO1xuXG4gICAgLy8gRGVmZXIgdmlzdWFsIGNvbnZlcnNpb24gZm9yIGludmFkZWQgaHVtYW5zIHVudGlsIHRoZSBlbmQgb2YgdGhlIHN0cnVnZ2xlIGFuaW1hdGlvblxuICAgIHRoaXMuZGVmZXJyZWRDb252ZXJzaW9uVmlzdWFscy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgY2lkIG9mIHJlc3VsdC5jb252ZXJ0ZWRDaGFySWRzKSB7XG4gICAgICB0aGlzLmRlZmVycmVkQ29udmVyc2lvblZpc3VhbHMuc2V0KGNpZCwge1xuICAgICAgICB3YXNBbGVydGVkOiBwcmVSZXN1bHRBbGVydGVkLmdldChjaWQpID8/IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRGVmZXIgdmlzdWFsIHNwYXduaW5nIG9mIG5ld2Jvcm4gM3JkIGh1bWFucyB1bnRpbCBhZnRlciB0aGUgYWZmZWN0aW9uYXRlIGFuaW1hdGlvblxuICAgIHRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGNpZCBvZiByZXN1bHQuYm9ybkNoYXJJZHMpIHtcbiAgICAgIHRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuYWRkKGNpZCk7XG4gICAgfVxuXG4gICAgY29uc3QgYnJlZWRpbmdIdW1hbklkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IGJpcnRoUm9vbVNldCA9IG5ldyBTZXQ8Um9vbUlkPihyZXN1bHQuYmlydGhSb29tcyk7XG4gICAgZm9yIChjb25zdCBjaCBvZiB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnMpIHtcbiAgICAgIGlmIChjaC5raW5kID09PSAnaHVtYW4nICYmIGJpcnRoUm9vbVNldC5oYXMoY2gucm9vbSkgJiYgIXRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuaGFzKGNoLmlkKSkge1xuICAgICAgICBicmVlZGluZ0h1bWFuSWRzLmFkZChjaC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMS4gQnJlZWRpbmcgc2V0dXA6IGN1dGUgYWZmZWN0aW9uYXRlIChcIlx1MzBBNFx1MzBDMVx1MzBFM1x1MzA2NFx1MzA0RlwiKSBhbmltYXRpb24gZmlyc3QsIHRoZW4gM3JkIGh1bWFuIHBvcHMgaW4hXG4gICAgY29uc3QgYWZmZWN0aW9uTXMgPSAxNTAwO1xuICAgIGlmIChyZXN1bHQuYmlydGhSb29tcy5sZW5ndGggPiAwKSB7XG4gICAgICByZXN1bHQuYmlydGhSb29tcy5mb3JFYWNoKChyb29tLCBpZHgpID0+IHtcbiAgICAgICAgdGhpcy5zaG93Um9vbVN0YXR1c1RhZyhyb29tLCAnXHU4QTk1XHU3NTFGXHU0RTJEJywgMHhmZjc3Y2MsIDB4ZmZlNmY3KTtcbiAgICAgICAgdGhpcy5wbGF5QnJlZWRpbmdBZmZlY3Rpb24ocm9vbSwgYWZmZWN0aW9uTXMsIGlkeCA9PT0gMCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAyLiBJbnZhc2lvbiBlZmZlY3RzICh+Mi4yNXMpOiBzdHJ1Z2dsZSBhcyBodW1hbiB2cyBhbGllbiBmaXJzdCwgdGhlbiB0cmFuc2Zvcm0gd2l0aCBmbGFzaCArIHBvcCFcbiAgICBpZiAocmVzdWx0LmludmFkZWRSb29tcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjb252ZXJ0ZWRTZXQgPSBuZXcgU2V0KHJlc3VsdC5jb252ZXJ0ZWRDaGFySWRzKTtcbiAgICAgIHJlc3VsdC5pbnZhZGVkUm9vbXMuZm9yRWFjaCgocm9vbSwgaWR4KSA9PiB7XG4gICAgICAgIHRoaXMuc2hvd1Jvb21TdGF0dXNUYWcocm9vbSwgJ1x1NEZCNVx1NzU2NVx1NEUyRCcsIDB4ZmY1Y2E4LCAweGZmZTA0Nyk7XG4gICAgICAgIHRoaXMucGxheUludmFzaW9uU3RydWdnbGUocm9vbSwgY29udmVydGVkU2V0LCBpZHggPT09IDApO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gTmV3bHkgYWxlcnRlZCBodW1hbnNcbiAgICBpZiAocmVzdWx0Lm5ld2x5QWxlcnRlZElkcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBhbGVydERlbGF5ID0gcmVzdWx0LmludmFkZWRSb29tcy5sZW5ndGggPiAwID8gMjYwIDogMDtcbiAgICAgIGNvbnN0IHRtID0gdGhpcy50aW1lLmRlbGF5ZWRDYWxsKGFsZXJ0RGVsYXksICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuaXNEZXN0cm95ZWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdhbGVydCcpO1xuICAgICAgICBmb3IgKGNvbnN0IGNpZCBvZiByZXN1bHQubmV3bHlBbGVydGVkSWRzKSB7XG4gICAgICAgICAgY29uc3QgY2ggPSB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2lkKTtcbiAgICAgICAgICBjb25zdCB2aXMgPSB0aGlzLmNoYXJWaXN1YWxzLmdldChjaWQpO1xuICAgICAgICAgIGlmIChjaCAmJiB2aXMpIHtcbiAgICAgICAgICAgIHRoaXMudXBkYXRlVmlzdWFsQXR0YWNobWVudHModmlzLCBjaCk7XG4gICAgICAgICAgICB2aXMuYWxlcnRCYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICAgICAgaWYgKCFicmVlZGluZ0h1bWFuSWRzLmhhcyhjaWQpKSB7XG4gICAgICAgICAgICAgIHZpcy5pc0FuaW1hdGluZyA9IHRydWU7XG4gICAgICAgICAgICAgIGNvbnN0IHR3ID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgICAgIHg6IHZpcy5zbG90WCArIDUsXG4gICAgICAgICAgICAgICAgeTogdmlzLnNsb3RZIC0gNSxcbiAgICAgICAgICAgICAgICBkdXJhdGlvbjogNjAsXG4gICAgICAgICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICAgICAgICByZXBlYXQ6IDQsXG4gICAgICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgdmlzLmlzQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHZpcy5zbG90WCwgdmlzLnNsb3RZKTtcbiAgICAgICAgICAgICAgICAgIHRoaXMucGxheUplbGx5TGFuZEJvdW5jZSh2aXMpO1xuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKHR3KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5yZXN1bHRUaW1lcnMucHVzaCh0bSk7XG4gICAgfVxuXG4gICAgLy8gV2FpdCB+Mi4zNXMgaWYgYmlydGggb2NjdXJyZWQgKDEuNXMgYWZmZWN0aW9uYXRlICsgcG9wLWluKSwgfjIuMjVzIGZvciBpbnZhc2lvbiwgb3Igc2hvcnQgYmVhdCBvdGhlcndpc2VcbiAgICBjb25zdCBob2xkTXMgPVxuICAgICAgcmVzdWx0LmJpcnRoUm9vbXMubGVuZ3RoID4gMFxuICAgICAgICA/IDIzNTBcbiAgICAgICAgOiByZXN1bHQuaW52YWRlZFJvb21zLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IDIyNTBcbiAgICAgICAgICA6IGhhc0V2ZW50c1xuICAgICAgICAgICAgPyA5MDBcbiAgICAgICAgICAgIDogNDUwO1xuXG4gICAgY29uc3QgZW5kVG0gPSB0aGlzLnRpbWUuZGVsYXllZENhbGwoaG9sZE1zLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0Rlc3Ryb3llZCkgcmV0dXJuO1xuICAgICAgdGhpcy5kZWZlcnJlZENvbnZlcnNpb25WaXN1YWxzLmNsZWFyKCk7XG4gICAgICB0aGlzLmRlZmVycmVkQmlydGhDaGFySWRzLmNsZWFyKCk7XG5cbiAgICAgIGZvciAoY29uc3Qgb2JqIG9mIHRoaXMucmVzdWx0VmZ4T2JqZWN0cykge1xuICAgICAgICBpZiAob2JqICYmIG9iai5hY3RpdmUpIG9iai5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlc3VsdFZmeE9iamVjdHMgPSBbXTtcblxuICAgICAgLy8gQ2xlYW5seSBjbGVhciBhbGwgUmVzdWx0IFBoYXNlIHRhZ3MgKCdcdTRGQjVcdTc1NjVcdTRFMkQnIC8gJ1x1OEE5NVx1NzUxRlx1NEUyRCcpXG4gICAgICBmb3IgKGNvbnN0IHRhZyBvZiB0aGlzLnJvb21TdGF0dXNUYWdzLnZhbHVlcygpKSB7XG4gICAgICAgIHRhZy5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJvb21TdGF0dXNUYWdzLmNsZWFyKCk7XG4gICAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmNoYXJWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICAgIHZpcy5zdGF0dXNUYWcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnB1enpsZVN0YXRlLm1vZGUgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgICAgaWYgKHByZXBhcmVUdXRvcmlhbE5leHRUdXJuKHRoaXMucHV6emxlU3RhdGUpKSB7XG4gICAgICAgICAgdGhpcy5sYXlvdXRDaGFyYWN0ZXJzSW5zdGFudCgpO1xuICAgICAgICAgIHRoaXMucmVkcmF3Qm9hcmQoKTtcbiAgICAgICAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG1hcmtUdXRvcmlhbFN0ZXBDb21wbGV0ZWQodGhpcy5wdXp6bGVTdGF0ZSk7XG4gICAgICAgICAgdGhpcy5wdXp6bGVTdGF0ZS5waGFzZSA9ICd0aGlua2luZyc7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd2aWN0b3J5Jyk7XG4gICAgICAgICAgdGhpcy5sYXlvdXRDaGFyYWN0ZXJzSW5zdGFudCgpO1xuICAgICAgICAgIHRoaXMucmVkcmF3Qm9hcmQoKTtcbiAgICAgICAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHJlc3VsdC5vdXRjb21lID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5wdXp6bGVTdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLnB1enpsZVN0YXRlLm91dGNvbWUgPSAndmljdG9yeSc7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndmljdG9yeScpO1xuICAgICAgICB0aGlzLnN0YXJ0VmljdG9yeUNlbGVicmF0aW9uKCk7XG4gICAgICAgIHRoaXMuaG9va3Mub25WaWN0b3J5Q2xlYXJlZCh0aGlzLnB1enpsZVN0YXRlLnR1cm4pO1xuICAgICAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgfSBlbHNlIGlmIChyZXN1bHQub3V0Y29tZSA9PT0gJ2RlZmVhdCcpIHtcbiAgICAgICAgdGhpcy5wdXp6bGVTdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLnB1enpsZVN0YXRlLm91dGNvbWUgPSAnZGVmZWF0JztcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdnYW1lb3ZlcicpO1xuICAgICAgICB0aGlzLmhvb2tzLm9uU3RhdGVDaGFuZ2VkKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wdXp6bGVTdGF0ZS50dXJuICs9IDE7XG4gICAgICAgIHRoaXMucHV6emxlU3RhdGUucGhhc2UgPSAndGhpbmtpbmcnO1xuICAgICAgICBhc3NpZ25UdXJuRGVzdGluYXRpb25zKHRoaXMucHV6emxlU3RhdGUpO1xuICAgICAgICB0aGlzLmxheW91dENoYXJhY3RlcnNJbnN0YW50KCk7XG4gICAgICAgIHRoaXMucmVkcmF3Qm9hcmQoKTtcbiAgICAgICAgdGhpcy5ob29rcy5vblN0YXRlQ2hhbmdlZCh0aGlzLnB1enpsZVN0YXRlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnJlc3VsdFRpbWVycy5wdXNoKGVuZFRtKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hlYXJ0KFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2l6ZTogbnVtYmVyLFxuICAgIGZpbGxDb2w6IG51bWJlcixcbiAgICBzdHJva2VDb2wgPSAweGZmZmZmZixcbiAgICBhbHBoYSA9IDEsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdID0gW107XG4gICAgY29uc3Qgc3RlcHMgPSAyNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAoaSAvIHN0ZXBzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgaHggPSAxNiAqIE1hdGgucG93KE1hdGguc2luKHQpLCAzKTtcbiAgICAgIGNvbnN0IGh5ID0gLSgxMyAqIE1hdGguY29zKHQpIC0gNSAqIE1hdGguY29zKDIgKiB0KSAtIDIgKiBNYXRoLmNvcygzICogdCkgLSBNYXRoLmNvcyg0ICogdCkpO1xuICAgICAgcHRzLnB1c2gobmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3ggKyAoaHggLyAxNikgKiBzaXplLCBjeSArIChoeSAvIDE2KSAqIHNpemUpKTtcbiAgICB9XG4gICAgZy5maWxsU3R5bGUoZmlsbENvbCwgYWxwaGEpO1xuICAgIGcuZmlsbFBvaW50cyhwdHMsIHRydWUpO1xuICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDEuMiwgc2l6ZSAqIDAuMTQpLCBzdHJva2VDb2wsIGFscGhhICogMC45Mik7XG4gICAgZy5zdHJva2VQb2ludHMocHRzLCB0cnVlKTtcbiAgICAvLyBDdXRlIGdsb3NzeSBoaWdobGlnaHQgZG90IG9uIHVwcGVyLWxlZnQgbG9iZVxuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCBhbHBoYSAqIDAuNzgpO1xuICAgIGcuZmlsbENpcmNsZShjeCAtIHNpemUgKiAwLjM2LCBjeSAtIHNpemUgKiAwLjI4LCBNYXRoLm1heCgxLjEsIHNpemUgKiAwLjE0KSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnJlZWRpbmdIZWFydCh4OiBudW1iZXIsIHk6IG51bWJlciwgc2l6ZTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCByaXNlRGlzdCA9IDM4KTogdm9pZCB7XG4gICAgY29uc3QgaGVhcnQgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldFBvc2l0aW9uKHgsIHkpLnNldERlcHRoKDE1KS5zZXRTY2FsZSgwLjI1KTtcbiAgICB0aGlzLmRyYXdIZWFydChoZWFydCwgMCwgMCwgc2l6ZSwgY29sb3IsIDB4ZmZmMGZhLCAxKTtcbiAgICB0aGlzLnJlc3VsdFZmeE9iamVjdHMucHVzaChoZWFydCk7XG5cbiAgICBjb25zdCBzd2F5QW1wID0gKE1hdGgucmFuZG9tKCkgPiAwLjUgPyAxIDogLTEpICogKDQgKyBNYXRoLnJhbmRvbSgpICogNSk7XG4gICAgY29uc3Qgc3dheUZyZXEgPSAyICsgTWF0aC5yYW5kb20oKSAqIDEuNTtcbiAgICBjb25zdCBkdXJhdGlvbiA9IDY4MCArIE1hdGgucmFuZG9tKCkgKiAyMDA7XG5cbiAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZENvdW50ZXIoe1xuICAgICAgZnJvbTogMCxcbiAgICAgIHRvOiAxLFxuICAgICAgZHVyYXRpb24sXG4gICAgICBvblVwZGF0ZTogKHR3ZWVuKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmlzRGVzdHJveWVkIHx8ICFoZWFydC5hY3RpdmUpIHJldHVybjtcbiAgICAgICAgY29uc3QgcCA9IHR3ZWVuLmdldFZhbHVlKCkgPz8gMDtcbiAgICAgICAgY29uc3QgZWFzZU91dCA9IDEgLSBNYXRoLnBvdygxIC0gcCwgMik7XG4gICAgICAgIGhlYXJ0LnNldFBvc2l0aW9uKFxuICAgICAgICAgIHggKyBNYXRoLnNpbihwICogTWF0aC5QSSAqIHN3YXlGcmVxKSAqIHN3YXlBbXAsXG4gICAgICAgICAgeSAtIGVhc2VPdXQgKiByaXNlRGlzdCxcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3QgcG9wU2NhbGUgPSBwIDwgMC4yMiA/IFBoYXNlci5NYXRoLkxpbmVhcigwLjI1LCAxLjE1LCBwIC8gMC4yMikgOiBQaGFzZXIuTWF0aC5MaW5lYXIoMS4xNSwgMC44NSwgKHAgLSAwLjIyKSAvIDAuNzgpO1xuICAgICAgICBoZWFydC5zZXRTY2FsZShwb3BTY2FsZSk7XG4gICAgICAgIGhlYXJ0LnNldEFuZ2xlKE1hdGguc2luKHAgKiBNYXRoLlBJICogMikgKiAxMCk7XG4gICAgICAgIGhlYXJ0LnNldEFscGhhKHAgPiAwLjY1ID8gTWF0aC5tYXgoMCwgMSAtIChwIC0gMC42NSkgLyAwLjM1KSA6IDEpO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgaWYgKGhlYXJ0LmFjdGl2ZSkgaGVhcnQuZGVzdHJveSgpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKHR3KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CaXJ0aFNwYXJrbGUoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIHNwcmVhZCA9IDI0KTogdm9pZCB7XG4gICAgY29uc3QgYW5nbGUgPSAtTWF0aC5QSSAvIDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjk7XG4gICAgY29uc3QgZGlzdCA9IDEyICsgTWF0aC5yYW5kb20oKSAqIHNwcmVhZDtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5hZGQuc3Rhcih4LCB5LCA0LCAyLCA1LjUsIGNvbG9yLCAxKS5zZXREZXB0aCgxNSkuc2V0U2NhbGUoMC40KTtcbiAgICB0aGlzLnJlc3VsdFZmeE9iamVjdHMucHVzaChzdGFyKTtcblxuICAgIGNvbnN0IHR3ID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHN0YXIsXG4gICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gOCxcbiAgICAgIHNjYWxlOiAxLjA1LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICByb3RhdGlvbjogTWF0aC5QSSAqIDAuODUsXG4gICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGlmIChzdGFyLmFjdGl2ZSkgc3Rhci5kZXN0cm95KCk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJpcnRoUG9wVmZ4KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHgsIHksIDEwLCAweGZmNzdjYywgMC4yOClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweDVjZjJlOCwgMC45OClcbiAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5yZXN1bHRWZnhPYmplY3RzLnB1c2gocmluZyk7XG5cbiAgICBjb25zdCByaW5nVHcgPSB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiAyLjksXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA0NDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGlmIChyaW5nLmFjdGl2ZSkgcmluZy5kZXN0cm95KCk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2gocmluZ1R3KTtcblxuICAgIGNvbnN0IGhlYXJ0Q29sb3JzID0gWzB4ZmY2NmI4LCAweGZmOGFkNCwgMHhmZmUwNDddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduQnJlZWRpbmdIZWFydChcbiAgICAgICAgeCArIChpIC0gMSkgKiAxMixcbiAgICAgICAgeSAtIDEwIC0gKGkgJSAyKSAqIDYsXG4gICAgICAgIDcuNSxcbiAgICAgICAgaGVhcnRDb2xvcnNbaSAlIGhlYXJ0Q29sb3JzLmxlbmd0aF0sXG4gICAgICAgIDM0LFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGFya0NvbG9ycyA9IFsweDVjZjJlOCwgMHhmZjY2YjgsIDB4ZmZlMDQ3LCAweGZmZmZmZl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyA4O1xuICAgICAgY29uc3QgZGlzdCA9IDIwICsgTWF0aC5yYW5kb20oKSAqIDE0O1xuICAgICAgY29uc3Qgc3RhciA9IHRoaXMuYWRkLnN0YXIoeCwgeSwgNCwgMi4yLCA1LjgsIHNwYXJrQ29sb3JzW2kgJSBzcGFya0NvbG9ycy5sZW5ndGhdLCAxKS5zZXREZXB0aCgxNik7XG4gICAgICB0aGlzLnJlc3VsdFZmeE9iamVjdHMucHVzaChzdGFyKTtcbiAgICAgIGNvbnN0IHR3ID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3RhcixcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgcm90YXRpb246IE1hdGguUEksXG4gICAgICAgIGR1cmF0aW9uOiA0NjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIGlmIChzdGFyLmFjdGl2ZSkgc3Rhci5kZXN0cm95KCk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheUJyZWVkaW5nQWZmZWN0aW9uKHJvb206IFJvb21JZCwgYWZmZWN0aW9uTXM6IG51bWJlciwgcGxheUF1ZGlvOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcGFyZW50Q2hhcnMgPSB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnNcbiAgICAgIC5maWx0ZXIoKGMpID0+IGMucm9vbSA9PT0gcm9vbSAmJiAhdGhpcy5kZWZlcnJlZEJpcnRoQ2hhcklkcy5oYXMoYy5pZCkpXG4gICAgICAuc29ydCgoYSwgYikgPT4ge1xuICAgICAgICBjb25zdCB2YSA9IHRoaXMuY2hhclZpc3VhbHMuZ2V0KGEuaWQpO1xuICAgICAgICBjb25zdCB2YiA9IHRoaXMuY2hhclZpc3VhbHMuZ2V0KGIuaWQpO1xuICAgICAgICByZXR1cm4gKHZhPy5zbG90WCA/PyAwKSAtICh2Yj8uc2xvdFggPz8gMCk7XG4gICAgICB9KTtcblxuICAgIGNvbnN0IHBhcmVudEVudHJpZXMgPSBwYXJlbnRDaGFyc1xuICAgICAgLm1hcCgoY2gpID0+ICh7IGNoLCB2aXM6IHRoaXMuY2hhclZpc3VhbHMuZ2V0KGNoLmlkKSB9KSlcbiAgICAgIC5maWx0ZXIoKGUpOiBlIGlzIHsgY2g6IENoYXJhY3RlclN0YXRlOyB2aXM6IENoYXJWaXN1YWwgfSA9PiBCb29sZWFuKGUudmlzKSk7XG5cbiAgICBjb25zdCBzcGF3bkFmdGVyQWZmZWN0aW9uID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNEZXN0cm95ZWQpIHJldHVybjtcbiAgICAgIGlmIChwbGF5QXVkaW8pIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdiaXJ0aCcpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXZlYWwgJiBjcmVhdGUgbmV3Ym9ybiBodW1hbihzKSBpbiB0aGlzIHJvb20gQUZURVIgdGhlIGFmZmVjdGlvbmF0ZSBhbmltYXRpb24gZmluaXNoZXNcbiAgICAgIGNvbnN0IGJvcm5JblJvb20gPSB0aGlzLnB1enpsZVN0YXRlLmNoYXJhY3RlcnMuZmlsdGVyKFxuICAgICAgICAoYykgPT4gYy5yb29tID09PSByb29tICYmIHRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuaGFzKGMuaWQpLFxuICAgICAgKTtcbiAgICAgIGZvciAoY29uc3QgbmV3Ym9ybiBvZiBib3JuSW5Sb29tKSB7XG4gICAgICAgIHRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuZGVsZXRlKG5ld2Jvcm4uaWQpO1xuICAgICAgICBpZiAoIXRoaXMuY2hhclZpc3VhbHMuaGFzKG5ld2Jvcm4uaWQpKSB7XG4gICAgICAgICAgdGhpcy5jcmVhdGVDaGFyVmlzdWFsKG5ld2Jvcm4pO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJvb21DaGFycyA9IHRoaXMucHV6emxlU3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoXG4gICAgICAgIChjKSA9PiBjLnJvb20gPT09IHJvb20gJiYgIXRoaXMuZGVmZXJyZWRCaXJ0aENoYXJJZHMuaGFzKGMuaWQpLFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGJvcm5TZXQgPSBuZXcgU2V0KGJvcm5JblJvb20ubWFwKChjKSA9PiBjLmlkKSk7XG5cbiAgICAgIHJvb21DaGFycy5mb3JFYWNoKChjaCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHZpcyA9IHRoaXMuY2hhclZpc3VhbHMuZ2V0KGNoLmlkKTtcbiAgICAgICAgaWYgKCF2aXMpIHJldHVybjtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuY29tcHV0ZVJvb21TbG90KHJvb20sIGlkeCwgcm9vbUNoYXJzLmxlbmd0aCk7XG4gICAgICAgIHZpcy5zbG90WCA9IHNsb3QueDtcbiAgICAgICAgdmlzLnNsb3RZID0gc2xvdC55O1xuICAgICAgICB2aXMuYmFzZVNjYWxlID0gc2xvdC5zY2FsZTtcbiAgICAgICAgdGhpcy51cGRhdGVWaXN1YWxBdHRhY2htZW50cyh2aXMsIGNoLCByb29tQ2hhcnMubGVuZ3RoKTtcblxuICAgICAgICBpZiAoYm9yblNldC5oYXMoY2guaWQpKSB7XG4gICAgICAgICAgdmlzLmlzQW5pbWF0aW5nID0gdHJ1ZTtcbiAgICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHNsb3QueCwgc2xvdC55KS5zZXRTY2FsZSgwLjA2KS5zZXRBbHBoYSgwKTtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKHNsb3Quc2NhbGUpLnNldFBvc2l0aW9uKDAsIDApLnNldEFuZ2xlKDApO1xuICAgICAgICAgIHZpcy5zaGFkb3cuc2V0UG9zaXRpb24oMCwgc2xvdC5zY2FsZSAqIDEwOCkuc2V0U2NhbGUoc2xvdC5zY2FsZSAqIDMuMSwgc2xvdC5zY2FsZSAqIDIuNyk7XG4gICAgICAgICAgdGhpcy5zaG93Q2hhclN0YXR1c1RhZyh2aXMsICdcdThBOTVcdTc1MUZcdUZGMDEnLCAweGZmNzdjYyk7XG4gICAgICAgICAgdGhpcy5zcGF3bkJpcnRoUG9wVmZ4KHNsb3QueCwgc2xvdC55KTtcblxuICAgICAgICAgIGNvbnN0IHBvcFR3ID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IHZpcy5jb250YWluZXIsXG4gICAgICAgICAgICBzY2FsZVg6IDEsXG4gICAgICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgICAgdmlzLmlzQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgICAgICAgICAgIGlmICghdGhpcy5pc0Rlc3Ryb3llZCAmJiB2aXMuc3ByaXRlLmFjdGl2ZSkge1xuICAgICAgICAgICAgICAgIHRoaXMucGxheUplbGx5TGFuZEJvdW5jZSh2aXMpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2gocG9wVHcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZpcy5pc0FuaW1hdGluZyA9IHRydWU7XG4gICAgICAgICAgY29uc3Qgc2V0dGxlVHcgPSB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgICAgIHg6IHNsb3QueCxcbiAgICAgICAgICAgIHk6IHNsb3QueSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgICAgdmlzLmlzQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgICAgICAgICAgIGlmICghdGhpcy5pc0Rlc3Ryb3llZCAmJiB2aXMuc3ByaXRlLmFjdGl2ZSkge1xuICAgICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUoc2xvdC5zY2FsZSkuc2V0UG9zaXRpb24oMCwgMCkuc2V0QW5nbGUoMCk7XG4gICAgICAgICAgICAgICAgdmlzLnNoYWRvdy5zZXRQb3NpdGlvbigwLCBzbG90LnNjYWxlICogMTA4KS5zZXRTY2FsZShzbG90LnNjYWxlICogMy4xLCBzbG90LnNjYWxlICogMi43KTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKHNldHRsZVR3KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuaG9va3Mub25TdGF0ZUNoYW5nZWQodGhpcy5nZXRWaXNpYmxlU3RhdGVGb3JVSSgpKTtcbiAgICB9O1xuXG4gICAgaWYgKHBhcmVudEVudHJpZXMubGVuZ3RoIDwgMikge1xuICAgICAgY29uc3QgZmFsbGJhY2tUbSA9IHRoaXMudGltZS5kZWxheWVkQ2FsbChhZmZlY3Rpb25Ncywgc3Bhd25BZnRlckFmZmVjdGlvbik7XG4gICAgICB0aGlzLnJlc3VsdFRpbWVycy5wdXNoKGZhbGxiYWNrVG0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGxlZnRWaXMgPSBwYXJlbnRFbnRyaWVzWzBdLnZpcztcbiAgICBjb25zdCByaWdodFZpcyA9IHBhcmVudEVudHJpZXNbMV0udmlzO1xuICAgIGxlZnRWaXMuaXNBbmltYXRpbmcgPSB0cnVlO1xuICAgIHJpZ2h0VmlzLmlzQW5pbWF0aW5nID0gdHJ1ZTtcblxuICAgIGNvbnN0IG1pZFggPSAobGVmdFZpcy5zbG90WCArIHJpZ2h0VmlzLnNsb3RYKSAvIDI7XG4gICAgY29uc3QgbWlkWSA9IChsZWZ0VmlzLnNsb3RZICsgcmlnaHRWaXMuc2xvdFkpIC8gMjtcbiAgICBjb25zdCBzbnVnZ2xlSGFsZiA9IE1hdGgubWF4KHRoaXMucm9vbVNpemUgKiAwLjExNSwgMTMpO1xuICAgIGNvbnN0IGhlYXJ0SGVhZFkgPSBtaWRZIC0gTWF0aC5tYXgoMTgsIGxlZnRWaXMuYmFzZVNjYWxlICogOTApO1xuXG4gICAgLy8gV2FybSByb3N5IHBpbmsgZ2xvdyBhdXJhIGJlaGluZCB0aGUgY291cGxlXG4gICAgY29uc3QgbG92ZUF1cmEgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZShtaWRYLCBtaWRZLCBNYXRoLm1heCgxOCwgdGhpcy5yb29tU2l6ZSAqIDAuMjQpLCAweGZmNjZiOCwgMC4xNClcbiAgICAgIC5zZXREZXB0aCg3KTtcbiAgICB0aGlzLnJlc3VsdFZmeE9iamVjdHMucHVzaChsb3ZlQXVyYSk7XG5cbiAgICAvLyBDdXRlIHJvc3kgY2hlZWsgYmx1c2ggb3ZhbHMgb24gZWFjaCBwYXJlbnQgaHVtYW5cbiAgICBjb25zdCBtYWtlQmx1c2hlcyA9ICh2aXM6IENoYXJWaXN1YWwpID0+IHtcbiAgICAgIGNvbnN0IGNoZWVrWCA9IHZpcy5iYXNlU2NhbGUgKiAyNDtcbiAgICAgIGNvbnN0IGNoZWVrWSA9IC12aXMuYmFzZVNjYWxlICogNDQ7XG4gICAgICBjb25zdCBidyA9IE1hdGgubWF4KDQsIHZpcy5iYXNlU2NhbGUgKiAxOCk7XG4gICAgICBjb25zdCBiaCA9IE1hdGgubWF4KDIuNSwgdmlzLmJhc2VTY2FsZSAqIDEwKTtcbiAgICAgIGNvbnN0IGJMZWZ0ID0gdGhpcy5hZGQuZWxsaXBzZSgtY2hlZWtYLCBjaGVla1ksIGJ3LCBiaCwgMHhmZjZmYTgsIDAuNzIpO1xuICAgICAgY29uc3QgYlJpZ2h0ID0gdGhpcy5hZGQuZWxsaXBzZShjaGVla1gsIGNoZWVrWSwgYncsIGJoLCAweGZmNmZhOCwgMC43Mik7XG4gICAgICB2aXMuY29udGFpbmVyLmFkZChbYkxlZnQsIGJSaWdodF0pO1xuICAgICAgdGhpcy5yZXN1bHRWZnhPYmplY3RzLnB1c2goYkxlZnQsIGJSaWdodCk7XG4gICAgICByZXR1cm4geyBiTGVmdCwgYlJpZ2h0LCBjaGVla1kgfTtcbiAgICB9O1xuXG4gICAgY29uc3QgbGVmdEJsdXNoID0gbWFrZUJsdXNoZXMobGVmdFZpcyk7XG4gICAgY29uc3QgcmlnaHRCbHVzaCA9IG1ha2VCbHVzaGVzKHJpZ2h0VmlzKTtcblxuICAgIGNvbnN0IGhlYXJ0V2F2ZXNGaXJlZCA9IFtmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZV07XG4gICAgY29uc3Qgc3RhcnRMZWZ0WCA9IGxlZnRWaXMuc2xvdFg7XG4gICAgY29uc3Qgc3RhcnRSaWdodFggPSByaWdodFZpcy5zbG90WDtcbiAgICBjb25zdCB0YXJnZXRMZWZ0WCA9IG1pZFggLSBzbnVnZ2xlSGFsZjtcbiAgICBjb25zdCB0YXJnZXRSaWdodFggPSBtaWRYICsgc251Z2dsZUhhbGY7XG5cbiAgICBjb25zdCBhZmZlY3Rpb25UdyA9IHRoaXMudHdlZW5zLmFkZENvdW50ZXIoe1xuICAgICAgZnJvbTogMCxcbiAgICAgIHRvOiAxLFxuICAgICAgZHVyYXRpb246IGFmZmVjdGlvbk1zLFxuICAgICAgb25VcGRhdGU6ICh0d2VlbikgPT4ge1xuICAgICAgICBpZiAodGhpcy5pc0Rlc3Ryb3llZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBwID0gdHdlZW4uZ2V0VmFsdWUoKSA/PyAwO1xuXG4gICAgICAgIGxldCBibGVuZFRvU251Z2dsZSA9IDE7XG4gICAgICAgIGxldCBudWRnZU9mZnNldCA9IDA7XG4gICAgICAgIGxldCB0aWx0RGVnID0gMDtcbiAgICAgICAgbGV0IGhvcExlZnRZID0gMDtcbiAgICAgICAgbGV0IGhvcFJpZ2h0WSA9IDA7XG4gICAgICAgIGxldCBzcXVhc2hMID0gMDtcbiAgICAgICAgbGV0IHNxdWFzaFIgPSAwO1xuXG4gICAgICAgIGlmIChwIDwgMC4yOCkge1xuICAgICAgICAgIC8vIEJlYXQgMDogTGVhbiAmIGhvcCBjbG9zZXIgdG9nZXRoZXJcbiAgICAgICAgICBjb25zdCB1ID0gcCAvIDAuMjg7XG4gICAgICAgICAgY29uc3QgZWFzZVUgPSAxIC0gTWF0aC5wb3coMSAtIHUsIDIpO1xuICAgICAgICAgIGJsZW5kVG9TbnVnZ2xlID0gZWFzZVU7XG4gICAgICAgICAgdGlsdERlZyA9IDEwICogZWFzZVU7XG4gICAgICAgICAgaG9wTGVmdFkgPSAtTWF0aC5zaW4oTWF0aC5QSSAqIHUpICogNztcbiAgICAgICAgICBob3BSaWdodFkgPSAtTWF0aC5zaW4oTWF0aC5QSSAqIHUpICogNztcbiAgICAgICAgICBzcXVhc2hMID0gTWF0aC5zaW4oTWF0aC5QSSAqIHUpICogLTAuMDk7XG4gICAgICAgICAgc3F1YXNoUiA9IHNxdWFzaEw7XG4gICAgICAgIH0gZWxzZSBpZiAocCA8IDAuNzIpIHtcbiAgICAgICAgICAvLyBCZWF0IDE6IFBsYXlmdWwgYWZmZWN0aW9uYXRlIHN3YXksIG51enpsZSAmIGhhcHB5IGFsdGVybmF0aW5nIGhvcHNcbiAgICAgICAgICBjb25zdCB1ID0gKHAgLSAwLjI4KSAvIDAuNDQ7XG4gICAgICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHUgKiBNYXRoLlBJICogMyk7XG4gICAgICAgICAgbnVkZ2VPZmZzZXQgPSBNYXRoLm1heCgwLCBzd2F5KSAqIDMuNTtcbiAgICAgICAgICB0aWx0RGVnID0gMTEgKyBzd2F5ICogNC41O1xuICAgICAgICAgIGhvcExlZnRZID0gLU1hdGguYWJzKE1hdGguc2luKHUgKiBNYXRoLlBJICogMikpICogNS41O1xuICAgICAgICAgIGhvcFJpZ2h0WSA9IC1NYXRoLmFicyhNYXRoLmNvcyh1ICogTWF0aC5QSSAqIDIpKSAqIDUuNTtcbiAgICAgICAgICBzcXVhc2hMID0gTWF0aC5zaW4odSAqIE1hdGguUEkgKiA0KSAqIDAuMDg7XG4gICAgICAgICAgc3F1YXNoUiA9IC1zcXVhc2hMO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEJlYXQgMjogSm95ZnVsIGNsaW1heCBzcXVlZXplICYgaGFwcHkgYm91bmNlIHRvZ2V0aGVyXG4gICAgICAgICAgY29uc3QgdSA9IChwIC0gMC43MikgLyAwLjI4O1xuICAgICAgICAgIGlmICh1IDwgMC4zNSkge1xuICAgICAgICAgICAgY29uc3QgayA9IHUgLyAwLjM1O1xuICAgICAgICAgICAgbnVkZ2VPZmZzZXQgPSAzICogaztcbiAgICAgICAgICAgIHRpbHREZWcgPSAxMyAqICgxICsgMC4xNSAqIGspO1xuICAgICAgICAgICAgc3F1YXNoTCA9IDAuMTQgKiBrO1xuICAgICAgICAgICAgc3F1YXNoUiA9IDAuMTQgKiBrO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zdCBrID0gKHUgLSAwLjM1KSAvIDAuNjU7XG4gICAgICAgICAgICBudWRnZU9mZnNldCA9IDMgKiAoMSAtIGspO1xuICAgICAgICAgICAgdGlsdERlZyA9IFBoYXNlci5NYXRoLkxpbmVhcigxNCwgNCwgayk7XG4gICAgICAgICAgICBjb25zdCBqdW1wID0gTWF0aC5zaW4oTWF0aC5QSSAqIGspO1xuICAgICAgICAgICAgaG9wTGVmdFkgPSAtanVtcCAqIDEwO1xuICAgICAgICAgICAgaG9wUmlnaHRZID0gLWp1bXAgKiAxMDtcbiAgICAgICAgICAgIHNxdWFzaEwgPSAtMC4xMiAqIGp1bXA7XG4gICAgICAgICAgICBzcXVhc2hSID0gLTAuMTIgKiBqdW1wO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGx4ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0TGVmdFgsIHRhcmdldExlZnRYLCBibGVuZFRvU251Z2dsZSkgKyBudWRnZU9mZnNldDtcbiAgICAgICAgY29uc3QgcnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRSaWdodFgsIHRhcmdldFJpZ2h0WCwgYmxlbmRUb1NudWdnbGUpIC0gbnVkZ2VPZmZzZXQ7XG5cbiAgICAgICAgaWYgKGxlZnRWaXMuY29udGFpbmVyLmFjdGl2ZSAmJiBsZWZ0VmlzLnNwcml0ZS5hY3RpdmUpIHtcbiAgICAgICAgICBsZWZ0VmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihseCwgbGVmdFZpcy5zbG90WSk7XG4gICAgICAgICAgbGVmdFZpcy5zcHJpdGUuc2V0WShob3BMZWZ0WSk7XG4gICAgICAgICAgbGVmdFZpcy5zcHJpdGUuc2V0QW5nbGUodGlsdERlZyk7XG4gICAgICAgICAgbGVmdFZpcy5zcHJpdGUuc2V0U2NhbGUobGVmdFZpcy5iYXNlU2NhbGUgKiAoMSArIHNxdWFzaEwpLCBsZWZ0VmlzLmJhc2VTY2FsZSAqICgxIC0gc3F1YXNoTCkpO1xuICAgICAgICAgIGxlZnRCbHVzaC5iTGVmdC5zZXRZKGxlZnRCbHVzaC5jaGVla1kgKyBob3BMZWZ0WSk7XG4gICAgICAgICAgbGVmdEJsdXNoLmJSaWdodC5zZXRZKGxlZnRCbHVzaC5jaGVla1kgKyBob3BMZWZ0WSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAocmlnaHRWaXMuY29udGFpbmVyLmFjdGl2ZSAmJiByaWdodFZpcy5zcHJpdGUuYWN0aXZlKSB7XG4gICAgICAgICAgcmlnaHRWaXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHJ4LCByaWdodFZpcy5zbG90WSk7XG4gICAgICAgICAgcmlnaHRWaXMuc3ByaXRlLnNldFkoaG9wUmlnaHRZKTtcbiAgICAgICAgICByaWdodFZpcy5zcHJpdGUuc2V0QW5nbGUoLXRpbHREZWcpO1xuICAgICAgICAgIHJpZ2h0VmlzLnNwcml0ZS5zZXRTY2FsZShyaWdodFZpcy5iYXNlU2NhbGUgKiAoMSArIHNxdWFzaFIpLCByaWdodFZpcy5iYXNlU2NhbGUgKiAoMSAtIHNxdWFzaFIpKTtcbiAgICAgICAgICByaWdodEJsdXNoLmJMZWZ0LnNldFkocmlnaHRCbHVzaC5jaGVla1kgKyBob3BSaWdodFkpO1xuICAgICAgICAgIHJpZ2h0Qmx1c2guYlJpZ2h0LnNldFkocmlnaHRCbHVzaC5jaGVla1kgKyBob3BSaWdodFkpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGxvdmVBdXJhLmFjdGl2ZSkge1xuICAgICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4ocCAqIE1hdGguUEkgKiA1KTtcbiAgICAgICAgICBsb3ZlQXVyYS5zZXRBbHBoYSgwLjEgKyAwLjE0ICogcHVsc2UpLnNldFNjYWxlKDAuOTIgKyAwLjE2ICogcHVsc2UpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU3Bhd24gY3V0ZSBmbG9hdGluZyBoZWFydHMgJiBzcGFya2xlcyBhY3Jvc3MgNCBiZWF0c1xuICAgICAgICBpZiAoIWhlYXJ0V2F2ZXNGaXJlZFswXSAmJiBwID49IDAuMTgpIHtcbiAgICAgICAgICBoZWFydFdhdmVzRmlyZWRbMF0gPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc3Bhd25CcmVlZGluZ0hlYXJ0KG1pZFgsIGhlYXJ0SGVhZFksIDguNSwgMHhmZjY2YjgsIDM2KTtcbiAgICAgICAgICB0aGlzLnNwYXduQmlydGhTcGFya2xlKG1pZFggLSA4LCBoZWFydEhlYWRZIC0gNCwgMHhmZmUwNDcsIDE2KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoIWhlYXJ0V2F2ZXNGaXJlZFsxXSAmJiBwID49IDAuNDIpIHtcbiAgICAgICAgICBoZWFydFdhdmVzRmlyZWRbMV0gPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc3Bhd25CcmVlZGluZ0hlYXJ0KG1pZFggLSA5LCBoZWFydEhlYWRZIC0gMywgNy41LCAweGZmNGQ4ZCwgNDApO1xuICAgICAgICAgIHRoaXMuc3Bhd25CcmVlZGluZ0hlYXJ0KG1pZFggKyAxMCwgaGVhcnRIZWFkWSArIDIsIDYuOCwgMHhmZjhhZDQsIDM0KTtcbiAgICAgICAgICB0aGlzLnNwYXduQmlydGhTcGFya2xlKG1pZFgsIGhlYXJ0SGVhZFkgLSA2LCAweGZmZjBmYSwgMTgpO1xuICAgICAgICB9XG4gICAgICAgIGlmICghaGVhcnRXYXZlc0ZpcmVkWzJdICYmIHAgPj0gMC42NSkge1xuICAgICAgICAgIGhlYXJ0V2F2ZXNGaXJlZFsyXSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zcGF3bkJyZWVkaW5nSGVhcnQobWlkWCArIDYsIGhlYXJ0SGVhZFkgLSA0LCA4LjUsIDB4ZmY2NmI4LCA0Mik7XG4gICAgICAgICAgdGhpcy5zcGF3bkJpcnRoU3BhcmtsZShtaWRYIC0gMTAsIGhlYXJ0SGVhZFkgLSAyLCAweGZmZTA0NywgMjApO1xuICAgICAgICAgIHRoaXMuc3Bhd25CaXJ0aFNwYXJrbGUobWlkWCArIDEyLCBoZWFydEhlYWRZIC0gOCwgMHg1Y2YyZTgsIDE4KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoIWhlYXJ0V2F2ZXNGaXJlZFszXSAmJiBwID49IDAuODgpIHtcbiAgICAgICAgICBoZWFydFdhdmVzRmlyZWRbM10gPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc3Bhd25CcmVlZGluZ0hlYXJ0KG1pZFgsIGhlYXJ0SGVhZFkgLSA2LCAxMC41LCAweGZmNGQ4ZCwgNDYpO1xuICAgICAgICAgIHRoaXMuc3Bhd25CcmVlZGluZ0hlYXJ0KG1pZFggLSAxNCwgaGVhcnRIZWFkWSwgNi41LCAweGZmZTA0NywgMzQpO1xuICAgICAgICAgIHRoaXMuc3Bhd25CcmVlZGluZ0hlYXJ0KG1pZFggKyAxNCwgaGVhcnRIZWFkWSwgNi41LCAweGZmOGFkNCwgMzQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAobG92ZUF1cmEuYWN0aXZlKSBsb3ZlQXVyYS5kZXN0cm95KCk7XG4gICAgICAgIGZvciAoY29uc3QgYiBvZiBbbGVmdEJsdXNoLmJMZWZ0LCBsZWZ0Qmx1c2guYlJpZ2h0LCByaWdodEJsdXNoLmJMZWZ0LCByaWdodEJsdXNoLmJSaWdodF0pIHtcbiAgICAgICAgICBpZiAoYi5hY3RpdmUpIGIuZGVzdHJveSgpO1xuICAgICAgICB9XG4gICAgICAgIGZvciAoY29uc3QgdmlzIG9mIFtsZWZ0VmlzLCByaWdodFZpc10pIHtcbiAgICAgICAgICB2aXMuaXNBbmltYXRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAodmlzLnNwcml0ZS5hY3RpdmUpIHtcbiAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0WSgwKS5zZXRBbmdsZSgwKS5zZXRTY2FsZSh2aXMuYmFzZVNjYWxlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgc3Bhd25BZnRlckFmZmVjdGlvbigpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKGFmZmVjdGlvblR3KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheUludmFzaW9uU3RydWdnbGUoXG4gICAgcm9vbTogUm9vbUlkLFxuICAgIGNvbnZlcnRlZFNldDogUmVhZG9ubHlTZXQ8c3RyaW5nPixcbiAgICBwbGF5QXVkaW86IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG9jY3VwYW50cyA9IHRoaXMucHV6emxlU3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMucm9vbSA9PT0gcm9vbSk7XG4gICAgY29uc3QgaW52YWRlcnMgPSBvY2N1cGFudHMuZmlsdGVyKChjKSA9PiBjLmtpbmQgPT09ICdhbGllbicgJiYgIWNvbnZlcnRlZFNldC5oYXMoYy5pZCkpO1xuICAgIGNvbnN0IHRhcmdldHMgPSBvY2N1cGFudHMuZmlsdGVyKChjKSA9PiBjb252ZXJ0ZWRTZXQuaGFzKGMuaWQpKTtcblxuICAgIGNvbnN0IGludmFkZXJFbnRyaWVzID0gaW52YWRlcnNcbiAgICAgIC5tYXAoKGNoKSA9PiAoeyBjaCwgdmlzOiB0aGlzLmNoYXJWaXN1YWxzLmdldChjaC5pZCkgfSkpXG4gICAgICAuZmlsdGVyKChlKTogZSBpcyB7IGNoOiBDaGFyYWN0ZXJTdGF0ZTsgdmlzOiBDaGFyVmlzdWFsIH0gPT4gQm9vbGVhbihlLnZpcykpO1xuICAgIGNvbnN0IHRhcmdldEVudHJpZXMgPSB0YXJnZXRzXG4gICAgICAubWFwKChjaCkgPT4gKHsgY2gsIHZpczogdGhpcy5jaGFyVmlzdWFscy5nZXQoY2guaWQpIH0pKVxuICAgICAgLmZpbHRlcigoZSk6IGUgaXMgeyBjaDogQ2hhcmFjdGVyU3RhdGU7IHZpczogQ2hhclZpc3VhbCB9ID0+IEJvb2xlYW4oZS52aXMpKTtcblxuICAgIGlmICh0YXJnZXRFbnRyaWVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgLy8gU2hvdyAnXHU0RkI1XHU3NTY1XHU0RTJEJyB0YWcgb24gdGhlIHRhcmdldHMgd2hpbGUga2VlcGluZyB0aGVpciBodW1hbiBsb29rIGR1cmluZyB0aGUgc2N1ZmZsZVxuICAgIGZvciAoY29uc3QgeyB2aXMgfSBvZiB0YXJnZXRFbnRyaWVzKSB7XG4gICAgICB0aGlzLnNob3dDaGFyU3RhdHVzVGFnKHZpcywgJ1x1NEZCNVx1NzU2NVx1NEUyRCcsIDB4ZmY1Y2E4KTtcbiAgICAgIHZpcy5pc0FuaW1hdGluZyA9IHRydWU7XG4gICAgfVxuICAgIGZvciAoY29uc3QgeyB2aXMgfSBvZiBpbnZhZGVyRW50cmllcykge1xuICAgICAgdmlzLmlzQW5pbWF0aW5nID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBjb25zdCByYiA9IHRoaXMucm9vbUJvdW5kcy5nZXQocm9vbSkhO1xuICAgIGNvbnN0IGF2Z1BvcyA9IChlbnRyaWVzOiBBcnJheTx7IHZpczogQ2hhclZpc3VhbCB9PiwgZmFsbGJhY2tYOiBudW1iZXIsIGZhbGxiYWNrWTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoZW50cmllcy5sZW5ndGggPT09IDApIHJldHVybiB7IHg6IGZhbGxiYWNrWCwgeTogZmFsbGJhY2tZIH07XG4gICAgICBsZXQgc3ggPSAwO1xuICAgICAgbGV0IHN5ID0gMDtcbiAgICAgIGZvciAoY29uc3QgZSBvZiBlbnRyaWVzKSB7XG4gICAgICAgIHN4ICs9IGUudmlzLnNsb3RYO1xuICAgICAgICBzeSArPSBlLnZpcy5zbG90WTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7IHg6IHN4IC8gZW50cmllcy5sZW5ndGgsIHk6IHN5IC8gZW50cmllcy5sZW5ndGggfTtcbiAgICB9O1xuXG4gICAgY29uc3QgaW52Q2VudGVyID0gYXZnUG9zKGludmFkZXJFbnRyaWVzLCByYi5jeCAtIHRoaXMucm9vbVNpemUgKiAwLjIsIHJiLmN5ICsgdGhpcy5yb29tU2l6ZSAqIDAuMDgpO1xuICAgIGNvbnN0IHRndENlbnRlciA9IGF2Z1Bvcyh0YXJnZXRFbnRyaWVzLCByYi5jeCArIHRoaXMucm9vbVNpemUgKiAwLjIsIHJiLmN5ICsgdGhpcy5yb29tU2l6ZSAqIDAuMDgpO1xuICAgIGNvbnN0IGNsYXNoWCA9IChpbnZDZW50ZXIueCArIHRndENlbnRlci54KSAvIDI7XG4gICAgY29uc3QgY2xhc2hZID0gKGludkNlbnRlci55ICsgdGd0Q2VudGVyLnkpIC8gMjtcblxuICAgIGNvbnN0IGJ1aWxkQWN0b3JNb3Rpb24gPSAoXG4gICAgICBlbnRyeTogeyBjaDogQ2hhcmFjdGVyU3RhdGU7IHZpczogQ2hhclZpc3VhbCB9LFxuICAgICAgb3BwQ2VudGVyOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgICBpc0ludmFkZXI6IGJvb2xlYW4sXG4gICAgKSA9PiB7XG4gICAgICBjb25zdCBkeCA9IG9wcENlbnRlci54IC0gZW50cnkudmlzLnNsb3RYO1xuICAgICAgY29uc3QgZHkgPSBvcHBDZW50ZXIueSAtIGVudHJ5LnZpcy5zbG90WTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBjb25zdCB1eCA9IGRpc3QgPiAxID8gZHggLyBkaXN0IDogaXNJbnZhZGVyID8gMSA6IC0xO1xuICAgICAgY29uc3QgdXkgPSBkaXN0ID4gMSA/IGR5IC8gZGlzdCA6IDA7XG4gICAgICBjb25zdCBsdW5nZURpc3QgPSBNYXRoLm1pbih0aGlzLnJvb21TaXplICogMC4xOSwgTWF0aC5tYXgoMTIsIGRpc3QgKiAwLjQ4KSk7XG4gICAgICBjb25zdCB0aWx0U2lnbiA9IE1hdGguYWJzKHV4KSA+IDAuMiA/IE1hdGguc2lnbih1eCkgOiBpc0ludmFkZXIgPyAxIDogLTE7XG4gICAgICByZXR1cm4geyAuLi5lbnRyeSwgdXgsIHV5LCBsdW5nZURpc3QsIHRpbHRTaWduLCBpc0ludmFkZXIgfTtcbiAgICB9O1xuXG4gICAgY29uc3QgYWN0b3JzID0gW1xuICAgICAgLi4uaW52YWRlckVudHJpZXMubWFwKChlKSA9PiBidWlsZEFjdG9yTW90aW9uKGUsIHRndENlbnRlciwgdHJ1ZSkpLFxuICAgICAgLi4udGFyZ2V0RW50cmllcy5tYXAoKGUpID0+IGJ1aWxkQWN0b3JNb3Rpb24oZSwgaW52Q2VudGVyLCBmYWxzZSkpLFxuICAgIF07XG5cbiAgICBjb25zdCBzdHJ1Z2dsZU1zID0gMTM1MDtcbiAgICBsZXQgZmlyZWRCZWF0cyA9IDA7XG5cbiAgICBjb25zdCBzdHJ1Z2dsZVR3ID0gdGhpcy50d2VlbnMuYWRkQ291bnRlcih7XG4gICAgICBmcm9tOiAwLFxuICAgICAgdG86IDEsXG4gICAgICBkdXJhdGlvbjogc3RydWdnbGVNcyxcbiAgICAgIG9uVXBkYXRlOiAodHdlZW4pID0+IHtcbiAgICAgICAgaWYgKHRoaXMuaXNEZXN0cm95ZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgcCA9IHR3ZWVuLmdldFZhbHVlKCkgPz8gMDtcbiAgICAgICAgY29uc3QgdG90YWxCZWF0cyA9IDM7XG4gICAgICAgIGNvbnN0IGJlYXRGbG9hdCA9IE1hdGgubWluKHRvdGFsQmVhdHMgLSAwLjAwMDEsIHAgKiB0b3RhbEJlYXRzKTtcbiAgICAgICAgY29uc3QgYmVhdElkeCA9IE1hdGguZmxvb3IoYmVhdEZsb2F0KTtcbiAgICAgICAgY29uc3QgdSA9IGJlYXRGbG9hdCAtIGJlYXRJZHg7XG5cbiAgICAgICAgbGV0IGZvcndhcmRGcmFjID0gMDtcbiAgICAgICAgbGV0IHNxdWFzaCA9IDA7XG4gICAgICAgIGxldCB0aWx0RGVnID0gMDtcbiAgICAgICAgbGV0IGhvcFkgPSAwO1xuXG4gICAgICAgIGlmICh1IDwgMC4xOCkge1xuICAgICAgICAgIC8vIEFudGljaXBhdGlvbiBwdWxsLWJhY2tcbiAgICAgICAgICBjb25zdCBrID0gTWF0aC5zaW4oKHUgLyAwLjE4KSAqIE1hdGguUEkgKiAwLjUpO1xuICAgICAgICAgIGZvcndhcmRGcmFjID0gLTAuMjYgKiBrO1xuICAgICAgICAgIHNxdWFzaCA9IDAuMTIgKiBrO1xuICAgICAgICAgIHRpbHREZWcgPSAtNyAqIGs7XG4gICAgICAgIH0gZWxzZSBpZiAodSA8IDAuMzQpIHtcbiAgICAgICAgICAvLyBGYXN0IGNvbWljYWwgZGFzaCB0b3dhcmQgdGhlIG1pZGRsZVxuICAgICAgICAgIGNvbnN0IGsgPSAodSAtIDAuMTgpIC8gMC4xNjtcbiAgICAgICAgICBmb3J3YXJkRnJhYyA9IFBoYXNlci5NYXRoLkxpbmVhcigtMC4yNiwgMS4wLCBrKTtcbiAgICAgICAgICBzcXVhc2ggPSAtMC4xNCAqIGs7XG4gICAgICAgICAgdGlsdERlZyA9IDE1ICogaztcbiAgICAgICAgICBob3BZID0gLU1hdGguc2luKE1hdGguUEkgKiBrKSAqIDc7XG4gICAgICAgIH0gZWxzZSBpZiAodSA8IDAuNzIpIHtcbiAgICAgICAgICAvLyBJbXBhY3QgKyByYXBpZCBjYXJ0b29uIGpvc3RsZSAmIHNwYXJrc1xuICAgICAgICAgIGlmIChmaXJlZEJlYXRzIDw9IGJlYXRJZHgpIHtcbiAgICAgICAgICAgIGZpcmVkQmVhdHMgPSBiZWF0SWR4ICsgMTtcbiAgICAgICAgICAgIGlmIChwbGF5QXVkaW8pIHtcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib25rJyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLnNwYXduSW52YXNpb25DbGFzaFZmeChjbGFzaFgsIGNsYXNoWSwgYmVhdElkeCk7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IHsgY2gsIHZpcyB9IG9mIHRhcmdldEVudHJpZXMpIHtcbiAgICAgICAgICAgICAgY29uc3QgZGVmZXJyZWQgPSB0aGlzLmRlZmVycmVkQ29udmVyc2lvblZpc3VhbHMuZ2V0KGNoLmlkKTtcbiAgICAgICAgICAgICAgY29uc3Qgc2hlZXQgPSBkZWZlcnJlZD8ud2FzQWxlcnRlZCA/ICdodW1hbnNfYWxlcnQnIDogJ2h1bWFuc19wYXN0ZWwnO1xuICAgICAgICAgICAgICBpZiAodmlzLnNwcml0ZS5hY3RpdmUpIHtcbiAgICAgICAgICAgICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUoc2hlZXQsIDEpOyAvLyBmbHVzdGVyZWQgLyB3aW5jaW5nIGh1bWFuIGZhY2VcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgZm9yIChjb25zdCB7IHZpcyB9IG9mIGludmFkZXJFbnRyaWVzKSB7XG4gICAgICAgICAgICAgIGlmICh2aXMuc3ByaXRlLmFjdGl2ZSkge1xuICAgICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0VGV4dHVyZSgnYWxpZW5zJywgYmVhdElkeCAlIDIgPT09IDAgPyAwIDogMyk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgayA9ICh1IC0gMC4zNCkgLyAwLjM4O1xuICAgICAgICAgIGNvbnN0IHNoYWtlID0gTWF0aC5zaW4oayAqIE1hdGguUEkgKiA1KSAqICgxIC0gayAqIDAuNCk7XG4gICAgICAgICAgZm9yd2FyZEZyYWMgPSAwLjg4IC0gMC4zMiAqIGsgKyBzaGFrZSAqIDAuMTg7XG4gICAgICAgICAgc3F1YXNoID0gMC4yNCAqIE1hdGguZXhwKC0zICogaykgKiBNYXRoLmNvcyhrICogTWF0aC5QSSAqIDIuNSk7XG4gICAgICAgICAgdGlsdERlZyA9IDExICogc2hha2U7XG4gICAgICAgICAgaG9wWSA9IC1NYXRoLmFicyhzaGFrZSkgKiA0O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEJvdW5jZSBiYWNrIHRvIHN0YW5jZSBiZWZvcmUgbmV4dCBjbGFzaFxuICAgICAgICAgIGNvbnN0IGsgPSAodSAtIDAuNzIpIC8gMC4yODtcbiAgICAgICAgICBmb3J3YXJkRnJhYyA9IFBoYXNlci5NYXRoLkxpbmVhcigwLjU2LCAwLCBrKTtcbiAgICAgICAgICBzcXVhc2ggPSAtMC4wOCAqIE1hdGguc2luKE1hdGguUEkgKiBrKTtcbiAgICAgICAgICB0aWx0RGVnID0gMDtcbiAgICAgICAgICBob3BZID0gLU1hdGguc2luKE1hdGguUEkgKiBrKSAqIDU7XG4gICAgICAgIH1cblxuICAgICAgICBmb3IgKGNvbnN0IGEgb2YgYWN0b3JzKSB7XG4gICAgICAgICAgaWYgKCFhLnZpcy5jb250YWluZXIuYWN0aXZlIHx8ICFhLnZpcy5zcHJpdGUuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBvZmZzZXQgPSBmb3J3YXJkRnJhYyAqIGEubHVuZ2VEaXN0O1xuICAgICAgICAgIGEudmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgICAgICAgIGEudmlzLnNsb3RYICsgYS51eCAqIG9mZnNldCxcbiAgICAgICAgICAgIGEudmlzLnNsb3RZICsgYS51eSAqIG9mZnNldCxcbiAgICAgICAgICApO1xuICAgICAgICAgIGEudmlzLnNwcml0ZS5zZXRZKGhvcFkpO1xuICAgICAgICAgIGEudmlzLnNwcml0ZS5zZXRTY2FsZShcbiAgICAgICAgICAgIGEudmlzLmJhc2VTY2FsZSAqICgxICsgc3F1YXNoKSxcbiAgICAgICAgICAgIGEudmlzLmJhc2VTY2FsZSAqICgxIC0gc3F1YXNoKSxcbiAgICAgICAgICApO1xuICAgICAgICAgIGEudmlzLnNwcml0ZS5zZXRBbmdsZShhLnRpbHRTaWduICogdGlsdERlZyk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmlzRGVzdHJveWVkKSByZXR1cm47XG4gICAgICAgIGZvciAoY29uc3QgYSBvZiBhY3RvcnMpIHtcbiAgICAgICAgICBpZiAoIWEudmlzLmNvbnRhaW5lci5hY3RpdmUgfHwgIWEudmlzLnNwcml0ZS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgICAgIGEudmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihhLnZpcy5zbG90WCwgYS52aXMuc2xvdFkpO1xuICAgICAgICAgIGEudmlzLnNwcml0ZS5zZXRZKDApLnNldEFuZ2xlKDApLnNldFNjYWxlKGEudmlzLmJhc2VTY2FsZSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAocGxheUF1ZGlvKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdpbnZhZGUnKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRyYW5zZm9ybWF0aW9uIGZpbmFsZTogYnJpZWYgc3F1YXNoIGFudGljaXBhdGlvbiAtPiBicmlnaHQgZmxhc2ggJiBwb3AgaW50byBhbGllbiFcbiAgICAgICAgZm9yIChjb25zdCB7IGNoLCB2aXMgfSBvZiB0YXJnZXRFbnRyaWVzKSB7XG4gICAgICAgICAgaWYgKCF2aXMuY29udGFpbmVyLmFjdGl2ZSB8fCAhdmlzLnNwcml0ZS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHNxdWVlemVUdyA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB2aXMuc3ByaXRlLFxuICAgICAgICAgICAgc2NhbGVYOiB2aXMuYmFzZVNjYWxlICogMS4yOCxcbiAgICAgICAgICAgIHNjYWxlWTogdmlzLmJhc2VTY2FsZSAqIDAuNzIsXG4gICAgICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICBpZiAodGhpcy5pc0Rlc3Ryb3llZCB8fCAhdmlzLmNvbnRhaW5lci5hY3RpdmUgfHwgIXZpcy5zcHJpdGUuYWN0aXZlKSByZXR1cm47XG5cbiAgICAgICAgICAgICAgLy8gTm93IHN3YXAgZnJvbSBodW1hbiB0byBhbGllbiFcbiAgICAgICAgICAgICAgdGhpcy5kZWZlcnJlZENvbnZlcnNpb25WaXN1YWxzLmRlbGV0ZShjaC5pZCk7XG4gICAgICAgICAgICAgIGNvbnN0IHRvdGFsSW5Sb29tID0gdGhpcy5wdXp6bGVTdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gYy5yb29tID09PSByb29tKS5sZW5ndGg7XG4gICAgICAgICAgICAgIHRoaXMudXBkYXRlVmlzdWFsQXR0YWNobWVudHModmlzLCBjaCwgdG90YWxJblJvb20pO1xuICAgICAgICAgICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUoJ2FsaWVucycsIDMpOyAvLyBqb3lmdWwgdHJhbnNmb3JtZWQgYWxpZW4gZ3JpblxuICAgICAgICAgICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKHZpcy5iYXNlU2NhbGUgKiAxLjQyLCB2aXMuYmFzZVNjYWxlICogMC42OCk7XG4gICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0VGludCgweGQ0ZmY5ZSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcblxuICAgICAgICAgICAgICB0aGlzLnNwYXduQ29udmVyc2lvbkZsYXNoKHZpcy5zbG90WCwgdmlzLnNsb3RZKTtcblxuICAgICAgICAgICAgICBjb25zdCBjbGVhclRpbnRUbSA9IHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMTUsICgpID0+IHtcbiAgICAgICAgICAgICAgICBpZiAodGhpcy5pc0Rlc3Ryb3llZCB8fCAhdmlzLnNwcml0ZS5hY3RpdmUpIHJldHVybjtcbiAgICAgICAgICAgICAgICB2aXMuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgdGhpcy5yZXN1bHRUaW1lcnMucHVzaChjbGVhclRpbnRUbSk7XG5cbiAgICAgICAgICAgICAgdGhpcy5wbGF5SmVsbHlMYW5kQm91bmNlKHZpcywgKCkgPT4ge1xuICAgICAgICAgICAgICAgIGlmICh0aGlzLmlzRGVzdHJveWVkIHx8ICF2aXMuc3ByaXRlLmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0VGV4dHVyZSgnYWxpZW5zJywgdmlzLnZhcmlhbnRJbmRleCAlIDQpO1xuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5hY3RpdmVUd2VlbnMucHVzaChzcXVlZXplVHcpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gT3JpZ2luYWwgaW52YWRlciBhbGllbnMgZG8gYSBjZWxlYnJhdG9yeSBob3AgdG9vXG4gICAgICAgIGZvciAoY29uc3QgeyB2aXMgfSBvZiBpbnZhZGVyRW50cmllcykge1xuICAgICAgICAgIGlmICghdmlzLmNvbnRhaW5lci5hY3RpdmUgfHwgIXZpcy5zcHJpdGUuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUoJ2FsaWVucycsIDMpO1xuICAgICAgICAgIHRoaXMucGxheUplbGx5TGFuZEJvdW5jZSh2aXMsICgpID0+IHtcbiAgICAgICAgICAgIGlmICh0aGlzLmlzRGVzdHJveWVkIHx8ICF2aXMuc3ByaXRlLmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgICAgICAgdmlzLnNwcml0ZS5zZXRUZXh0dXJlKCdhbGllbnMnLCB2aXMudmFyaWFudEluZGV4ICUgNCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG4gICAgdGhpcy5hY3RpdmVUd2VlbnMucHVzaChzdHJ1Z2dsZVR3KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25JbnZhc2lvbkNsYXNoVmZ4KGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIGJlYXRJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIENlbnRyYWwgY2FydG9vbiBpbXBhY3Qgc3RhciBmbGFzaFxuICAgIGNvbnN0IGJ1cnN0ID0gdGhpcy5hZGRcbiAgICAgIC5zdGFyKGN4LCBjeSwgNiwgNCwgMTMsIGJlYXRJZHggJSAyID09PSAwID8gMHhmZmUwNDcgOiAweGZmNWNhOCwgMC45NSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgY29uc3QgYnVyc3RUdyA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBidXJzdCxcbiAgICAgIHNjYWxlWDogMS41LFxuICAgICAgc2NhbGVZOiAxLjUsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIHJvdGF0aW9uOiBNYXRoLlBJICogMC42LFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJ1cnN0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKGJ1cnN0VHcpO1xuXG4gICAgLy8gRmx5aW5nIG5lb24gc3BhcmtzICYgdGlueSBzdGFyc1xuICAgIGNvbnN0IHNwYXJrQ29sb3JzID0gWzB4ZmZlMDQ3LCAweGZmNWNhOCwgMHg1Y2YyZTgsIDB4NWNmZjJlXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDc7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDcgKyBNYXRoLnJhbmRvbSgpICogMC40NTtcbiAgICAgIGNvbnN0IGRpc3QgPSAxOCArIE1hdGgucmFuZG9tKCkgKiAxODtcbiAgICAgIGNvbnN0IGNvbCA9IHNwYXJrQ29sb3JzWyhpICsgYmVhdElkeCkgJSBzcGFya0NvbG9ycy5sZW5ndGhdO1xuICAgICAgY29uc3Qgc3BhcmsgPVxuICAgICAgICBpICUgMiA9PT0gMFxuICAgICAgICAgID8gdGhpcy5hZGQuc3RhcihjeCwgY3ksIDQsIDIsIDUuMiwgY29sLCAxKS5zZXREZXB0aCgxNSlcbiAgICAgICAgICA6IHRoaXMuYWRkLmNpcmNsZShjeCwgY3ksIDIuOCwgY29sLCAxKS5zZXREZXB0aCgxNSk7XG4gICAgICBjb25zdCB0dyA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNwYXJrLFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAtIDQsXG4gICAgICAgIHNjYWxlOiAwLjI1LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgcm90YXRpb246IE1hdGguUEksXG4gICAgICAgIGR1cmF0aW9uOiAyOTAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzcGFyay5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgIH1cblxuICAgIC8vIFNvZnQgY2FydG9vbiBkdXN0IC8gc21va2UgcHVmZnMgYXJvdW5kIHRoZSBzY3VmZmxlXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcHVmZkRpc3QgPSA4ICsgTWF0aC5yYW5kb20oKSAqIDE0O1xuICAgICAgY29uc3QgcHVmZiA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCwgY3kgKyA0LCA1ICsgTWF0aC5yYW5kb20oKSAqIDMsIDB4ZThkNWZmLCAwLjY1KVxuICAgICAgICAuc2V0RGVwdGgoMTQpO1xuICAgICAgY29uc3QgdHcgPSB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwdWZmLFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZ2xlKSAqIHB1ZmZEaXN0LFxuICAgICAgICB5OiBjeSArIE1hdGguc2luKGFuZ2xlKSAqIHB1ZmZEaXN0IC0gNixcbiAgICAgICAgc2NhbGU6IDEuNzUsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMzQwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Db252ZXJzaW9uRmxhc2goeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoeCwgeSwgMTAsIDB4NWNmZjJlLCAwLjM1KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZDRmZjllLCAwLjk4KVxuICAgICAgLnNldERlcHRoKDE1KTtcbiAgICBjb25zdCByaW5nVHcgPSB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiAzLjEsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgICB0aGlzLmFjdGl2ZVR3ZWVucy5wdXNoKHJpbmdUdyk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAxMDtcbiAgICAgIGNvbnN0IGRpc3QgPSAyNCArIE1hdGgucmFuZG9tKCkgKiAxODtcbiAgICAgIGNvbnN0IGNvbCA9IGkgJSAyID09PSAwID8gMHg1Y2ZmMmUgOiAweGZmZTA0NztcbiAgICAgIGNvbnN0IHN0YXIgPSB0aGlzLmFkZC5zdGFyKHgsIHksIDQsIDIuNSwgNi4yLCBjb2wsIDEpLnNldERlcHRoKDE2KTtcbiAgICAgIGNvbnN0IHR3ID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3RhcixcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgcm90YXRpb246IE1hdGguUEksXG4gICAgICAgIGR1cmF0aW9uOiA0ODAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3Rhci5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYWN0aXZlVHdlZW5zLnB1c2godHcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1Jvb21TdGF0dXNUYWcocm9vbTogUm9vbUlkLCBsYWJlbDogc3RyaW5nLCBib3JkZXJDb2w6IG51bWJlciwgdGV4dENvbDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmIgPSB0aGlzLnJvb21Cb3VuZHMuZ2V0KHJvb20pO1xuICAgIGlmICghcmIpIHJldHVybjtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5yb29tU3RhdHVzVGFncy5nZXQocm9vbSk7XG4gICAgaWYgKHByZXYpIHByZXYuZGVzdHJveSgpO1xuXG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDE0MGUzOCwgMC45Nik7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0zOCwgLTEyLCA3NiwgMjQsIDExKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgYm9yZGVyQ29sLCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMzgsIC0xMiwgNzYsIDI0LCAxMSk7XG5cbiAgICBjb25zdCBoZXhDb2xvciA9ICcjJyArIHRleHRDb2wudG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDYsICcwJyk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfU1RBQ0ssXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogaGV4Q29sb3IsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKGRwcik7XG5cbiAgICBjb25zdCB0YWdTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucm9vbVNpemUgLyAxMjgsIDAuNzIsIDEuMCk7XG4gICAgY29uc3QgdGFnID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIocmIuY3gsIHJiLnRvcCArIE1hdGgubWF4KDEyLCB0aGlzLnJvb21TaXplICogMC4xMiksIFtiZywgdHh0XSlcbiAgICAgIC5zZXRTY2FsZSh0YWdTY2FsZSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5yb29tU3RhdHVzVGFncy5zZXQocm9vbSwgdGFnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NoYXJTdGF0dXNUYWcodmlzOiBDaGFyVmlzdWFsLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmcgPSB2aXMuc3RhdHVzVGFnLmdldERhdGEoJ2JnJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGJnLmNsZWFyKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MTMwZTM2LCAwLjk2KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLTMwLCAtMTAsIDYwLCAyMCwgOSk7XG4gICAgYmcubGluZVN0eWxlKDEuOCwgY29sb3IsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0zMCwgLTEwLCA2MCwgMjAsIDkpO1xuICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQobGFiZWwpO1xuICAgIHZpcy5zdGF0dXNUZXh0LnNldENvbG9yKCcjJyArIGNvbG9yLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg2LCAnMCcpKTtcbiAgICB2aXMuc3RhdHVzVGFnLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VmljdG9yeUNlbGVicmF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeUZpcmV3b3Jrcz8uc3RhcnQoKTtcbiAgfVxuXG4gIHVwZGF0ZSh0aW1lOiBudW1iZXIsIGRlbHRhID0gMTYuNjY2Nyk6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeUZpcmV3b3Jrcz8udXBkYXRlKGRlbHRhKTtcblxuICAgIC8vIFR3aW5rbGUgYmFja2dyb3VuZCBzdGFycyAmIDQtcG9pbnQgc3BhcmtsZXNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFyRG90cykge1xuICAgICAgY29uc3Qgd2F2ZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiAwLjAwMjIgKiBzLnNwZWVkICsgcy5waGFzZSk7XG4gICAgICBzLm9iai5zZXRBbHBoYShzLmJhc2VBbHBoYSArIDAuNDUgKiB3YXZlKTtcbiAgICAgIGlmIChzLnR3aW5rbGVTY2FsZSkge1xuICAgICAgICBzLm9iai5zZXRTY2FsZSgwLjc1ICsgMC40ICogd2F2ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHB1bHNpbmcgZ29sZGVuLXllbGxvdyBoYWxvIG9uIG1pbmVkIHJvYWRzIHNvIHRyYXBzIHN0YXkgdW5taXN0YWthYmxlXG4gICAgaWYgKHRoaXMudHJhcEdyYXBoaWNzKSB7XG4gICAgICBjb25zdCB0ZyA9IHRoaXMudHJhcEdyYXBoaWNzO1xuICAgICAgdGcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IHZpc2libGVUcmFwcyA9IHRoaXMuZ2V0VmlzaWJsZVRyYXBzKCk7XG4gICAgICBpZiAodmlzaWJsZVRyYXBzLnNpemUgPiAwKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDAuMDA2NSk7XG4gICAgICAgIGNvbnN0IGJhc2VSID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKHRoaXMucm9hZEdhcCAqIDAuMzYsIHRoaXMucm9vbVNpemUgKiAwLjExKSk7XG4gICAgICAgIGZvciAoY29uc3Qga2V5IG9mIHZpc2libGVUcmFwcykge1xuICAgICAgICAgIGNvbnN0IHJiID0gdGhpcy5yb2FkQm91bmRzLmdldChrZXkpO1xuICAgICAgICAgIGlmICghcmIpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGlzQmxvY2tlZCA9IHRoaXMucHV6emxlU3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhrZXkpO1xuICAgICAgICAgIGNvbnN0IHJpbmdSID0gKGlzQmxvY2tlZCA/IGJhc2VSICogMS4yNSA6IGJhc2VSKSArIHB1bHNlICogNDtcbiAgICAgICAgICB0Zy5saW5lU3R5bGUoMS44LCAweGZmZTA0NywgMC4yOCArIHB1bHNlICogMC4zNCk7XG4gICAgICAgICAgdGcuc3Ryb2tlQ2lyY2xlKHJiLmN4LCByYi5jeSwgcmluZ1IpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHVsc2luZyBndWlkZSByaW5nIGZvciBpbnRlcmFjdGl2ZSB0dXRvcmlhbCB0YXJnZXRzIChyb2FkIHRvIGJsb2NrIG9yIHJvb20gdG8gZHJhZyBpbnRvKVxuICAgIGlmICh0aGlzLnR1dG9yaWFsR3JhcGhpY3MpIHtcbiAgICAgIGNvbnN0IHR1dEcgPSB0aGlzLnR1dG9yaWFsR3JhcGhpY3M7XG4gICAgICB0dXRHLmNsZWFyKCk7XG4gICAgICBjb25zdCB0dXQgPSB0aGlzLnB1enpsZVN0YXRlPy50dXRvcmlhbDtcbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5wdXp6bGVTdGF0ZT8ubW9kZSA9PT0gJ3R1dG9yaWFsJyAmJlxuICAgICAgICB0aGlzLnB1enpsZVN0YXRlLnBoYXNlID09PSAndGhpbmtpbmcnICYmXG4gICAgICAgIHR1dCAmJlxuICAgICAgICAhdHV0LnN0ZXBDb21wbGV0ZWRcbiAgICAgICkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiAwLjAwNzUpO1xuICAgICAgICBpZiAodHV0LmhpZ2hsaWdodFJvYWQpIHtcbiAgICAgICAgICBjb25zdCByYiA9IHRoaXMucm9hZEJvdW5kcy5nZXQodHV0LmhpZ2hsaWdodFJvYWQpO1xuICAgICAgICAgIGlmIChyYikge1xuICAgICAgICAgICAgY29uc3QgciA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbih0aGlzLnJvYWRHYXAgKiAwLjQ4LCB0aGlzLnJvb21TaXplICogMC4xNikpICsgcHVsc2UgKiA2O1xuICAgICAgICAgICAgdHV0Ry5saW5lU3R5bGUoMy4yLCAweGZmZTA0NywgMC41NSArIHB1bHNlICogMC40NSk7XG4gICAgICAgICAgICB0dXRHLnN0cm9rZUNpcmNsZShyYi5jeCwgcmIuY3ksIHIpO1xuICAgICAgICAgICAgdHV0Ry5saW5lU3R5bGUoMS44LCAweGZmNWNhOCwgMC4zNSArIHB1bHNlICogMC40KTtcbiAgICAgICAgICAgIHR1dEcuc3Ryb2tlQ2lyY2xlKHJiLmN4LCByYi5jeSwgciArIDUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAodHV0LmhpZ2hsaWdodFJvb20pIHtcbiAgICAgICAgICBjb25zdCByYiA9IHRoaXMucm9vbUJvdW5kcy5nZXQodHV0LmhpZ2hsaWdodFJvb20pO1xuICAgICAgICAgIGlmIChyYikge1xuICAgICAgICAgICAgY29uc3QgcGFkID0gNSArIHB1bHNlICogNTtcbiAgICAgICAgICAgIHR1dEcubGluZVN0eWxlKDMuMiwgMHg1Y2ZmMmUsIDAuNSArIHB1bHNlICogMC41KTtcbiAgICAgICAgICAgIHR1dEcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgICAgICAgIHJiLmxlZnQgLSBwYWQsXG4gICAgICAgICAgICAgIHJiLnRvcCAtIHBhZCxcbiAgICAgICAgICAgICAgcmIuc2l6ZSArIHBhZCAqIDIsXG4gICAgICAgICAgICAgIHJiLnNpemUgKyBwYWQgKiAyLFxuICAgICAgICAgICAgICAyMixcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIHNxdWlzaHkgaWRsZSBicmVhdGhpbmcgKyBib2JiaW5nIGR1cmluZyB0aGlua2luZy90aXRsZVxuICAgIGlmICh0aGlzLnB1enpsZVN0YXRlLnBoYXNlID09PSAndGhpbmtpbmcnKSB7XG4gICAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmNoYXJWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICAgIGlmICh0aGlzLmRyYWdnaW5nQWxpZW5JZCA9PT0gdmlzLmlkIHx8IHZpcy5pc0FuaW1hdGluZykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGJyZWF0aCA9IE1hdGguc2luKHRpbWUgKiAwLjAwNDQgKyB2aXMuYm9iUGhhc2UpO1xuICAgICAgICBjb25zdCBzeCA9IHZpcy5iYXNlU2NhbGUgKiAoMSArIGJyZWF0aCAqIDAuMDQyKTtcbiAgICAgICAgY29uc3Qgc3kgPSB2aXMuYmFzZVNjYWxlICogKDEgLSBicmVhdGggKiAwLjA0Mik7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUoc3gsIHN5KTtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRZKC1NYXRoLmFicyhicmVhdGgpICogMi44KTtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRBbmdsZShNYXRoLnNpbih0aW1lICogMC4wMDI2ICsgdmlzLmJvYlBoYXNlKSAqIDIuNCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMuY2hhclZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgICAgaWYgKHZpcy5pc0FuaW1hdGluZykgY29udGludWU7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0WSgwKTtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRBbmdsZSgwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbnRlcmZhY2UgRmlyZXdvcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBzaXplOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICB0d2lua2xlUGhhc2U6IG51bWJlcjtcbiAgdHJhaWw6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT47XG59XG5cbmludGVyZmFjZSBGaXJld29ya0ZsYXNoIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgTkVPTl9QQUxFVFRFID0gW1xuICAnIzVjZmYyZScsIC8vIG5lb24gZ3JlZW5cbiAgJyM1Y2YyZTgnLCAvLyBuZW9uIGN5YW5cbiAgJyNmZjVjYTgnLCAvLyBuZW9uIHBpbmtcbiAgJyNmZmUwNDcnLCAvLyBuZW9uIGdvbGRcbiAgJyNiOTdjZmYnLCAvLyBuZW9uIHB1cnBsZVxuXTtcblxuZXhwb3J0IGNsYXNzIFZpY3RvcnlGaXJld29ya3Mge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEIHwgbnVsbDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZpcmV3b3JrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGZsYXNoZXM6IEZpcmV3b3JrRmxhc2hbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHNwYXduRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbmV4dFNwYXduRGVsYXkgPSAwLjQyO1xuICBwcml2YXRlIGJ1cnN0Q291bnQgPSAwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgd2lkdGggPSAwO1xuICBwcml2YXRlIGhlaWdodCA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGwpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICB0aGlzLmN0eCA9IGNhbnZhcyA/IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpIDogbnVsbDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FudmFzKSByZXR1cm47XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMSwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmZsYXNoZXMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5zcGF3bkVsYXBzZWQgPSAwO1xuICAgIHRoaXMubmV4dFNwYXduRGVsYXkgPSAwLjQyO1xuICAgIHRoaXMuYnVyc3RDb3VudCA9IDA7XG5cbiAgICAvLyBJbW1lZGlhdGUgb3BlbmluZyBzYWx2byBmcmFtaW5nIHRoZSB2aWN0b3J5IGNhcmQgc28gZmlyZXdvcmtzIGFyZSB2aXNpYmxlIHJpZ2h0IGF3YXlcbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy53aWR0aCAqIDAuMjIsIHRoaXMuaGVpZ2h0ICogMC4yOCk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMud2lkdGggKiAwLjc4LCB0aGlzLmhlaWdodCAqIDAuMjYpO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLndpZHRoICogMC41LCB0aGlzLmhlaWdodCAqIDAuMTYpO1xuICB9XG5cbiAgcHVibGljIHN0b3AoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuZmxhc2hlcyA9IFtdO1xuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmNhbnZhcykge1xuICAgICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKDEsIDAsIDAsIDEsIDAsIDApO1xuICAgICAgdGhpcy5jdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMuY2FudmFzLndpZHRoLCB0aGlzLmNhbnZhcy5oZWlnaHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5jYW52YXMpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuYWN0aXZlICYmIHRoaXMucGFydGljbGVzLmxlbmd0aCA9PT0gMCAmJiB0aGlzLmZsYXNoZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgZGVsdGFNcyAvIDEwMDApKTtcblxuICAgIGlmICh0aGlzLmFjdGl2ZSkge1xuICAgICAgdGhpcy5zcGF3bkVsYXBzZWQgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zcGF3bkVsYXBzZWQgPj0gdGhpcy5uZXh0U3Bhd25EZWxheSkge1xuICAgICAgICB0aGlzLnNwYXduRWxhcHNlZCA9IDA7XG4gICAgICAgIHRoaXMubmV4dFNwYXduRGVsYXkgPSAwLjM2ICsgTWF0aC5yYW5kb20oKSAqIDAuMjQ7XG4gICAgICAgIHRoaXMuc3Bhd25GcmFtZWRCdXJzdCgpO1xuICAgICAgICBpZiAodGhpcy5idXJzdENvdW50ICUgMyA9PT0gMCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25GcmFtZWRCdXJzdCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZHJhZyA9IE1hdGgucG93KDAuMTgsIGR0KTtcbiAgICBjb25zdCBncmF2aXR5ID0gMTE1O1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxhc2hlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuZmxhc2hlc1tpXTtcbiAgICAgIGYubGlmZSAtPSBkdDtcbiAgICAgIGlmIChmLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmZsYXNoZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIHAudHJhaWwucHVzaCh7IHg6IHAueCwgeTogcC55IH0pO1xuICAgICAgaWYgKHAudHJhaWwubGVuZ3RoID4gNSkge1xuICAgICAgICBwLnRyYWlsLnNoaWZ0KCk7XG4gICAgICB9XG5cbiAgICAgIHAudnggKj0gZHJhZztcbiAgICAgIHAudnkgPSBwLnZ5ICogZHJhZyArIGdyYXZpdHkgKiBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRnJhbWVkQnVyc3QoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICAvLyBGcmFtZSBidXJzdHMgaW4gdGhlIG9wZW4gYmFuZHMgYXJvdW5kIHRoZSBjZW50cmFsIHZpY3RvcnkgY2FyZFxuICAgIGNvbnN0IHpvbmUgPSB0aGlzLmJ1cnN0Q291bnQgJSA0O1xuICAgIGxldCBjeDogbnVtYmVyO1xuICAgIGxldCBjeTogbnVtYmVyO1xuICAgIGlmICh6b25lID09PSAwKSB7XG4gICAgICBjeCA9IHcgKiAoMC4wOCArIE1hdGgucmFuZG9tKCkgKiAwLjIpO1xuICAgICAgY3kgPSBoICogKDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC42OCk7XG4gICAgfSBlbHNlIGlmICh6b25lID09PSAxKSB7XG4gICAgICBjeCA9IHcgKiAoMC43MiArIE1hdGgucmFuZG9tKCkgKiAwLjIpO1xuICAgICAgY3kgPSBoICogKDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC42OCk7XG4gICAgfSBlbHNlIGlmICh6b25lID09PSAyKSB7XG4gICAgICBjeCA9IHcgKiAoMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjY0KTtcbiAgICAgIGN5ID0gaCAqICgwLjEgKyBNYXRoLnJhbmRvbSgpICogMC4xNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN4ID0gdyAqICgwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuNjQpO1xuICAgICAgY3kgPSBoICogKDAuNzYgKyBNYXRoLnJhbmRvbSgpICogMC4xNCk7XG4gICAgfVxuICAgIHRoaXMuc3Bhd25CdXJzdChjeCwgY3kpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KGN4OiBudW1iZXIsIGN5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwcmltYXJ5ID0gTkVPTl9QQUxFVFRFW3RoaXMuYnVyc3RDb3VudCAlIE5FT05fUEFMRVRURS5sZW5ndGhdO1xuICAgIGNvbnN0IHNlY29uZGFyeSA9IE5FT05fUEFMRVRURVsodGhpcy5idXJzdENvdW50ICsgMikgJSBORU9OX1BBTEVUVEUubGVuZ3RoXTtcbiAgICB0aGlzLmJ1cnN0Q291bnQrKztcblxuICAgIHRoaXMuZmxhc2hlcy5wdXNoKHtcbiAgICAgIHg6IGN4LFxuICAgICAgeTogY3ksXG4gICAgICBjb2xvcjogcHJpbWFyeSxcbiAgICAgIHJhZGl1czogNDQgKyBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICBsaWZlOiAwLjI4LFxuICAgICAgbWF4TGlmZTogMC4yOCxcbiAgICB9KTtcblxuICAgIGNvbnN0IG91dGVyQ291bnQgPSAyMDtcbiAgICBjb25zdCBiYXNlU3BlZWQgPSAxMzUgKyBNYXRoLnJhbmRvbSgpICogNzU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBvdXRlckNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBvdXRlckNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4xODtcbiAgICAgIGNvbnN0IHNwZWVkID0gYmFzZVNwZWVkICogKDAuNzggKyBNYXRoLnJhbmRvbSgpICogMC4zNik7XG4gICAgICBjb25zdCBtYXhMaWZlID0gMC45NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/IHNlY29uZGFyeSA6IHByaW1hcnksXG4gICAgICAgIHNpemU6IDIuNiArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgIG1heExpZmUsXG4gICAgICAgIHR3aW5rbGVQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB0cmFpbDogW10sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBpbm5lckNvdW50ID0gMTA7XG4gICAgY29uc3QgaW5uZXJTcGVlZCA9IGJhc2VTcGVlZCAqIDAuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGlubmVyQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGlubmVyQ291bnQgKyAwLjE2O1xuICAgICAgY29uc3Qgc3BlZWQgPSBpbm5lclNwZWVkICogKDAuOCArIE1hdGgucmFuZG9tKCkgKiAwLjM1KTtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjcyICsgTWF0aC5yYW5kb20oKSAqIDAuMzI7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgY29sb3I6ICcjZmZlMDQ3JyxcbiAgICAgICAgc2l6ZTogMi4wICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgdHdpbmtsZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHRyYWlsOiBbXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMuY2FudmFzKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuXG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxhc2hlcykge1xuICAgICAgY29uc3QgcCA9IDEgLSBmLmxpZmUgLyBmLm1heExpZmU7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcCkgKiAwLjU1O1xuICAgICAgY29uc3QgciA9IGYucmFkaXVzICogKDAuMzUgKyBwICogMC45KTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoZi54LCBmLnksIDAsIGYueCwgZi55LCByKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZmZmJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM1LCBmLmNvbG9yKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhmLngsIGYueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBsaWZlUmF0aW8gPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY29uc3QgdHdpbmtsZSA9XG4gICAgICAgIGxpZmVSYXRpbyA8IDAuNDVcbiAgICAgICAgICA/IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4oKDEgLSBsaWZlUmF0aW8pICogMzggKyBwLnR3aW5rbGVQaGFzZSlcbiAgICAgICAgICA6IDE7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIGxpZmVSYXRpbyAqIDEuMzUpICogdHdpbmtsZTtcblxuICAgICAgaWYgKHAudHJhaWwubGVuZ3RoID49IDIpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcC5jb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IHAuc2l6ZSAqIDEuMTU7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhICogMC41NTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHAudHJhaWxbMF0ueCwgcC50cmFpbFswXS55KTtcbiAgICAgICAgZm9yIChsZXQgdCA9IDE7IHQgPCBwLnRyYWlsLmxlbmd0aDsgdCsrKSB7XG4gICAgICAgICAgY3R4LmxpbmVUbyhwLnRyYWlsW3RdLngsIHAudHJhaWxbdF0ueSk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gT3V0ZXIgbmVvbiBoYWxvXG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYSAqIDAuNDU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqIDIuMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gQnJpZ2h0IHBhcnRpY2xlIGNvcmVcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIENyaXNwIHdoaXRlLWhvdCBjZW50ZXJcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhICogMC45O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqIDAuNDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEFsaWVuTW92ZVBsYW4sXG4gIEFsaWVuU3RlcCxcbiAgQ2hhcmFjdGVyS2luZCxcbiAgQ2hhcmFjdGVyU3RhdGUsXG4gIEdhbWVNb2RlLFxuICBIdW1hbk1vdmVQbGFuLFxuICBIdW1hblN0ZXAsXG4gIE1vdmVtZW50UGxhbixcbiAgUmVzdWx0T3V0Y29tZSxcbiAgUm9hZEtleSxcbiAgUm9vbUlkLFxuICBQdXp6bGVTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBTExfUk9PTVM6IFJvb21JZFtdID0gWzEsIDIsIDMsIDQsIDUsIDYsIDcsIDgsIDldO1xuXG5leHBvcnQgY29uc3QgQUxMX1JPQURTOiBBcnJheTxbUm9vbUlkLCBSb29tSWRdPiA9IFtcbiAgLy8gSG9yaXpvbnRhbFxuICBbMSwgMl0sXG4gIFsyLCAzXSxcbiAgWzQsIDVdLFxuICBbNSwgNl0sXG4gIFs3LCA4XSxcbiAgWzgsIDldLFxuICAvLyBWZXJ0aWNhbFxuICBbMSwgNF0sXG4gIFsyLCA1XSxcbiAgWzMsIDZdLFxuICBbNCwgN10sXG4gIFs1LCA4XSxcbiAgWzYsIDldLFxuXTtcblxuY29uc3QgTkVJR0hCT1JTOiBSZWNvcmQ8Um9vbUlkLCBSb29tSWRbXT4gPSB7XG4gIDE6IFsyLCA0XSxcbiAgMjogWzEsIDMsIDVdLFxuICAzOiBbMiwgNl0sXG4gIDQ6IFsxLCA1LCA3XSxcbiAgNTogWzIsIDQsIDYsIDhdLFxuICA2OiBbMywgNSwgOV0sXG4gIDc6IFs0LCA4XSxcbiAgODogWzUsIDcsIDldLFxuICA5OiBbNiwgOF0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gcm9hZEtleShhOiBSb29tSWQsIGI6IFJvb21JZCk6IFJvYWRLZXkge1xuICByZXR1cm4gYSA8IGIgPyBgJHthfS0ke2J9YCA6IGAke2J9LSR7YX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VSb2FkS2V5KGtleTogUm9hZEtleSk6IFtSb29tSWQsIFJvb21JZF0ge1xuICBjb25zdCBbYSwgYl0gPSBrZXkuc3BsaXQoJy0nKS5tYXAoTnVtYmVyKTtcbiAgcmV0dXJuIFthIGFzIFJvb21JZCwgYiBhcyBSb29tSWRdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TmVpZ2hib3JzKHJvb206IFJvb21JZCk6IFJvb21JZFtdIHtcbiAgcmV0dXJuIE5FSUdIQk9SU1tyb29tXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJvb21Ub0dyaWQocm9vbTogUm9vbUlkKTogeyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfSB7XG4gIGNvbnN0IGlkeCA9IHJvb20gLSAxO1xuICByZXR1cm4geyByb3c6IE1hdGguZmxvb3IoaWR4IC8gMyksIGNvbDogaWR4ICUgMyB9O1xufVxuXG5mdW5jdGlvbiBzaHVmZmxlPFQ+KGFycjogVFtdKTogVFtdIHtcbiAgY29uc3QgY29weSA9IFsuLi5hcnJdO1xuICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFtjb3B5W2ldLCBjb3B5W2pdXSA9IFtjb3B5W2pdLCBjb3B5W2ldXTtcbiAgfVxuICByZXR1cm4gY29weTtcbn1cblxuLyoqXG4gKiBGaW5kcyBhIHJhbmRvbWl6ZWQgc2hvcnRlc3QgcGF0aCBvbiB0aGUgM3gzIGdyaWQgZnJvbSBgc3RhcnRgIHRvIGBnb2FsYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGZpbmRTaG9ydGVzdFBhdGgoc3RhcnQ6IFJvb21JZCwgZ29hbDogUm9vbUlkKTogUm9vbUlkW10ge1xuICBpZiAoc3RhcnQgPT09IGdvYWwpIHJldHVybiBbc3RhcnRdO1xuICBjb25zdCBxdWV1ZTogUm9vbUlkW11bXSA9IFtbc3RhcnRdXTtcbiAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8Um9vbUlkPihbc3RhcnRdKTtcblxuICB3aGlsZSAocXVldWUubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IHBhdGggPSBxdWV1ZS5zaGlmdCgpITtcbiAgICBjb25zdCBjdXJyID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgIGNvbnN0IG5laWdoYm9ycyA9IHNodWZmbGUoTkVJR0hCT1JTW2N1cnJdKTtcbiAgICBmb3IgKGNvbnN0IG5leHQgb2YgbmVpZ2hib3JzKSB7XG4gICAgICBpZiAobmV4dCA9PT0gZ29hbCkge1xuICAgICAgICByZXR1cm4gWy4uLnBhdGgsIG5leHRdO1xuICAgICAgfVxuICAgICAgaWYgKCF2aXNpdGVkLmhhcyhuZXh0KSkge1xuICAgICAgICB2aXNpdGVkLmFkZChuZXh0KTtcbiAgICAgICAgcXVldWUucHVzaChbLi4ucGF0aCwgbmV4dF0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gW3N0YXJ0XTtcbn1cblxuZnVuY3Rpb24gZ2V0U2FmZVJlYWNoYWJsZVJvb21zKHN0YXJ0OiBSb29tSWQsIHRyYXBzOiBSZWFkb25seVNldDxSb2FkS2V5Pik6IFJvb21JZFtdIHtcbiAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8Um9vbUlkPihbc3RhcnRdKTtcbiAgY29uc3QgcXVldWU6IFJvb21JZFtdID0gW3N0YXJ0XTtcbiAgY29uc3QgcmVhY2hhYmxlOiBSb29tSWRbXSA9IFtdO1xuXG4gIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgY29uc3QgY3VyciA9IHF1ZXVlLnNoaWZ0KCkhO1xuICAgIGZvciAoY29uc3QgbmV4dCBvZiBORUlHSEJPUlNbY3Vycl0pIHtcbiAgICAgIGlmICh2aXNpdGVkLmhhcyhuZXh0KSkgY29udGludWU7XG4gICAgICBpZiAodHJhcHMuaGFzKHJvYWRLZXkoY3VyciwgbmV4dCkpKSBjb250aW51ZTtcbiAgICAgIHZpc2l0ZWQuYWRkKG5leHQpO1xuICAgICAgcmVhY2hhYmxlLnB1c2gobmV4dCk7XG4gICAgICBxdWV1ZS5wdXNoKG5leHQpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhY2hhYmxlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZmluZFNob3J0ZXN0UGF0aEF2b2lkaW5nVHJhcHMoXG4gIHN0YXJ0OiBSb29tSWQsXG4gIGdvYWw6IFJvb21JZCxcbiAgdHJhcHM6IFJlYWRvbmx5U2V0PFJvYWRLZXk+LFxuKTogUm9vbUlkW10gfCBudWxsIHtcbiAgaWYgKHN0YXJ0ID09PSBnb2FsKSByZXR1cm4gW3N0YXJ0XTtcbiAgY29uc3QgcXVldWU6IFJvb21JZFtdW10gPSBbW3N0YXJ0XV07XG4gIGNvbnN0IHZpc2l0ZWQgPSBuZXcgU2V0PFJvb21JZD4oW3N0YXJ0XSk7XG5cbiAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBwYXRoID0gcXVldWUuc2hpZnQoKSE7XG4gICAgY29uc3QgY3VyciA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcbiAgICBjb25zdCBuZWlnaGJvcnMgPSBzaHVmZmxlKE5FSUdIQk9SU1tjdXJyXSk7XG4gICAgZm9yIChjb25zdCBuZXh0IG9mIG5laWdoYm9ycykge1xuICAgICAgaWYgKHRyYXBzLmhhcyhyb2FkS2V5KGN1cnIsIG5leHQpKSkgY29udGludWU7XG4gICAgICBpZiAobmV4dCA9PT0gZ29hbCkge1xuICAgICAgICByZXR1cm4gWy4uLnBhdGgsIG5leHRdO1xuICAgICAgfVxuICAgICAgaWYgKCF2aXNpdGVkLmhhcyhuZXh0KSkge1xuICAgICAgICB2aXNpdGVkLmFkZChuZXh0KTtcbiAgICAgICAgcXVldWUucHVzaChbLi4ucGF0aCwgbmV4dF0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuZnVuY3Rpb24gZmluZE1pblRyYXBQYXRoKFxuICBzdGFydDogUm9vbUlkLFxuICBnb2FsOiBSb29tSWQsXG4gIHRyYXBzOiBSZWFkb25seVNldDxSb2FkS2V5Pixcbik6IFJvb21JZFtdIHtcbiAgaWYgKHN0YXJ0ID09PSBnb2FsKSByZXR1cm4gW3N0YXJ0XTtcbiAgY29uc3QgZGlzdCA9IG5ldyBNYXA8Um9vbUlkLCBudW1iZXI+KCk7XG4gIGNvbnN0IHBhcmVudCA9IG5ldyBNYXA8Um9vbUlkLCBSb29tSWQ+KCk7XG4gIGNvbnN0IHVudmlzaXRlZCA9IG5ldyBTZXQ8Um9vbUlkPihBTExfUk9PTVMpO1xuXG4gIGZvciAoY29uc3QgciBvZiBBTExfUk9PTVMpIHtcbiAgICBkaXN0LnNldChyLCByID09PSBzdGFydCA/IDAgOiBJbmZpbml0eSk7XG4gIH1cblxuICB3aGlsZSAodW52aXNpdGVkLnNpemUgPiAwKSB7XG4gICAgbGV0IGN1cnI6IFJvb21JZCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgciBvZiB1bnZpc2l0ZWQpIHtcbiAgICAgIGNvbnN0IGQgPSBkaXN0LmdldChyKSE7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgY3VyciA9IHI7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChjdXJyID09PSBudWxsIHx8IGJlc3REaXN0ID09PSBJbmZpbml0eSB8fCBjdXJyID09PSBnb2FsKSBicmVhaztcbiAgICB1bnZpc2l0ZWQuZGVsZXRlKGN1cnIpO1xuXG4gICAgY29uc3QgbmVpZ2hib3JzID0gc2h1ZmZsZShORUlHSEJPUlNbY3Vycl0pO1xuICAgIGZvciAoY29uc3QgbmV4dCBvZiBuZWlnaGJvcnMpIHtcbiAgICAgIGlmICghdW52aXNpdGVkLmhhcyhuZXh0KSkgY29udGludWU7XG4gICAgICBjb25zdCB3ZWlnaHQgPSB0cmFwcy5oYXMocm9hZEtleShjdXJyLCBuZXh0KSkgPyAxMDAgOiAxO1xuICAgICAgY29uc3QgYWx0ID0gYmVzdERpc3QgKyB3ZWlnaHQ7XG4gICAgICBpZiAoYWx0IDwgZGlzdC5nZXQobmV4dCkhKSB7XG4gICAgICAgIGRpc3Quc2V0KG5leHQsIGFsdCk7XG4gICAgICAgIHBhcmVudC5zZXQobmV4dCwgY3Vycik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgaWYgKCFwYXJlbnQuaGFzKGdvYWwpKSB7XG4gICAgcmV0dXJuIGZpbmRTaG9ydGVzdFBhdGgoc3RhcnQsIGdvYWwpO1xuICB9XG5cbiAgY29uc3QgcGF0aDogUm9vbUlkW10gPSBbZ29hbF07XG4gIGxldCBzdGVwOiBSb29tSWQgfCB1bmRlZmluZWQgPSBnb2FsO1xuICB3aGlsZSAoc3RlcCAhPT0gdW5kZWZpbmVkICYmIHN0ZXAgIT09IHN0YXJ0KSB7XG4gICAgc3RlcCA9IHBhcmVudC5nZXQoc3RlcCk7XG4gICAgaWYgKHN0ZXAgIT09IHVuZGVmaW5lZCkge1xuICAgICAgcGF0aC5wdXNoKHN0ZXApO1xuICAgIH1cbiAgfVxuICBwYXRoLnJldmVyc2UoKTtcbiAgcmV0dXJuIHBhdGhbMF0gPT09IHN0YXJ0ID8gcGF0aCA6IGZpbmRTaG9ydGVzdFBhdGgoc3RhcnQsIGdvYWwpO1xufVxuXG5jb25zdCBUVVJOMV9NQVhfU09MVVRJT05fT1BTID0gMztcbmNvbnN0IE1BWF9UVVJOMV9HRU5FUkFUSU9OX0FUVEVNUFRTID0gMjU2O1xuXG5mdW5jdGlvbiBidWlsZFJhbmRvbUluaXRpYWxTdGF0ZShzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycpOiBQdXp6bGVTdGF0ZSB7XG4gIGNvbnN0IHJvb21zID0gc2h1ZmZsZShBTExfUk9PTVMpO1xuICBjb25zdCBjaGFyYWN0ZXJzOiBDaGFyYWN0ZXJTdGF0ZVtdID0gW107XG4gIGxldCBuZXh0Q2hhclNlcSA9IDE7XG5cbiAgLy8gMSBhbGllbiArIDggaHVtYW5zIHJhbmRvbWx5IHBsYWNlZCAxIHBlciByb29tXG4gIHJvb21zLmZvckVhY2goKHJvb20sIGlkeCkgPT4ge1xuICAgIGNvbnN0IGlzQWxpZW4gPSBpZHggPT09IDA7XG4gICAgY2hhcmFjdGVycy5wdXNoKHtcbiAgICAgIGlkOiBgY18ke25leHRDaGFyU2VxKyt9YCxcbiAgICAgIGtpbmQ6IGlzQWxpZW4gPyAnYWxpZW4nIDogJ2h1bWFuJyxcbiAgICAgIHJvb20sXG4gICAgICBhbGVydGVkOiBmYWxzZSxcbiAgICAgIG5ld2x5Qm9ybjogZmFsc2UsXG4gICAgICB0YXJnZXRSb29tOiBudWxsLFxuICAgICAgaW5pdGlhbFRhcmdldFJvb206IG51bGwsXG4gICAgICByb3V0ZTogW3Jvb21dLFxuICAgICAgaW5pdGlhbFJvdXRlOiBbcm9vbV0sXG4gICAgICBhbGllbk9yZGVyOiAwLFxuICAgICAgcmVkaXJlY3RlZFRoaXNUdXJuOiBmYWxzZSxcbiAgICB9KTtcbiAgfSk7XG5cbiAgLy8gU29ydCBjaGFyYWN0ZXJzIGJ5IHJvb20gSUQgZm9yIGRldGVybWluaXN0aWMgaW5pdGlhbCBhbGllbk9yZGVyIC8gZGlzcGxheSBjb25zaXN0ZW5jeVxuICBjaGFyYWN0ZXJzLnNvcnQoKGEsIGIpID0+IGEucm9vbSAtIGIucm9vbSk7XG5cbiAgY29uc3Qgc3RhdGU6IFB1enpsZVN0YXRlID0ge1xuICAgIG1vZGU6ICdpbnZhc2lvbicsXG4gICAgdHVybjogMSxcbiAgICBtYXhUdXJuczogNCxcbiAgICBwaGFzZTogJ3RoaW5raW5nJyxcbiAgICBzY3JlZW4sXG4gICAgb3V0Y29tZTogJ25vbmUnLFxuICAgIG9wZXJhdGlvbnNVc2VkOiAwLFxuICAgIG1heE9wZXJhdGlvbnM6IDEwLFxuICAgIGNoYXJhY3RlcnMsXG4gICAgYmxvY2tlZFJvYWRzOiBuZXcgU2V0PFJvYWRLZXk+KCksXG4gICAgdHJhcHM6IG5ldyBTZXQ8Um9hZEtleT4oKSxcbiAgICBuZXh0Q2hhclNlcSxcbiAgfTtcblxuICBhc3NpZ25UdXJuRGVzdGluYXRpb25zKHN0YXRlKTtcbiAgcmV0dXJuIHN0YXRlO1xufVxuXG5jb25zdCBTVVJWSVZBTF9JTklUSUFMX0hVTUFOUyA9IDM7XG5jb25zdCBNQVhfU1VSVklWQUxfR0VORVJBVElPTl9BVFRFTVBUUyA9IDY0O1xuXG5mdW5jdGlvbiBidWlsZFJhbmRvbVN1cnZpdmFsSW5pdGlhbFN0YXRlKHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyk6IFB1enpsZVN0YXRlIHtcbiAgY29uc3Qgcm9vbXMgPSBzaHVmZmxlKEFMTF9ST09NUyk7XG4gIGNvbnN0IGNoYXJhY3RlcnM6IENoYXJhY3RlclN0YXRlW10gPSBbXTtcbiAgbGV0IG5leHRDaGFyU2VxID0gMTtcblxuICAvLyAzIGFsZXJ0ZWQgaHVtYW5zICsgNiBhbGllbnMgcmFuZG9tbHkgcGxhY2VkIDEgcGVyIHJvb20gYWNyb3NzIHRoZSAzeDMgZ3JpZFxuICByb29tcy5mb3JFYWNoKChyb29tLCBpZHgpID0+IHtcbiAgICBjb25zdCBpc0h1bWFuID0gaWR4IDwgU1VSVklWQUxfSU5JVElBTF9IVU1BTlM7XG4gICAgY2hhcmFjdGVycy5wdXNoKHtcbiAgICAgIGlkOiBgY18ke25leHRDaGFyU2VxKyt9YCxcbiAgICAgIGtpbmQ6IGlzSHVtYW4gPyAnaHVtYW4nIDogJ2FsaWVuJyxcbiAgICAgIHJvb20sXG4gICAgICBhbGVydGVkOiBpc0h1bWFuLCAvLyBIdW1hbnMgc3RhcnQgaW4gYWxlcnQgbW9kZSBpbiBTdXJ2aXZhbCBTdHJhdGVneVxuICAgICAgbmV3bHlCb3JuOiBmYWxzZSxcbiAgICAgIHRhcmdldFJvb206IG51bGwsXG4gICAgICBpbml0aWFsVGFyZ2V0Um9vbTogbnVsbCxcbiAgICAgIHJvdXRlOiBbcm9vbV0sXG4gICAgICBpbml0aWFsUm91dGU6IFtyb29tXSxcbiAgICAgIGFsaWVuT3JkZXI6IDAsXG4gICAgICByZWRpcmVjdGVkVGhpc1R1cm46IGZhbHNlLFxuICAgIH0pO1xuICB9KTtcblxuICBjaGFyYWN0ZXJzLnNvcnQoKGEsIGIpID0+IGEucm9vbSAtIGIucm9vbSk7XG5cbiAgY29uc3Qgc3RhdGU6IFB1enpsZVN0YXRlID0ge1xuICAgIG1vZGU6ICdzdXJ2aXZhbCcsXG4gICAgdHVybjogMSxcbiAgICBtYXhUdXJuczogMyxcbiAgICBwaGFzZTogJ3RoaW5raW5nJyxcbiAgICBzY3JlZW4sXG4gICAgb3V0Y29tZTogJ25vbmUnLFxuICAgIG9wZXJhdGlvbnNVc2VkOiAwLFxuICAgIG1heE9wZXJhdGlvbnM6IDUsXG4gICAgY2hhcmFjdGVycyxcbiAgICBibG9ja2VkUm9hZHM6IG5ldyBTZXQ8Um9hZEtleT4oKSxcbiAgICB0cmFwczogbmV3IFNldDxSb2FkS2V5PigpLFxuICAgIG5leHRDaGFyU2VxLFxuICB9O1xuXG4gIGFzc2lnblR1cm5EZXN0aW5hdGlvbnMoc3RhdGUpO1xuICByZXR1cm4gc3RhdGU7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVN1cnZpdmFsSW5pdGlhbFN0YXRlKHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyk6IFB1enpsZVN0YXRlIHtcbiAgY29uc3Qgc3RhdGUgPSBidWlsZFJhbmRvbVN1cnZpdmFsSW5pdGlhbFN0YXRlKHNjcmVlbik7XG4gIGNvbnN0IHRvdGFsQWxpZW5zID0gOSAtIFNVUlZJVkFMX0lOSVRJQUxfSFVNQU5TO1xuXG4gIC8vIEF2b2lkIHRyaXZpYWwgVHVybiAxIGJvYXJkcyB3aGVyZSAwIHBsYXllciBvcGVyYXRpb25zIGFscmVhZHkgd2lwZSBvdXQgZXZlcnkgYWxpZW5cbiAgZm9yIChsZXQgYXR0ZW1wdCA9IDA7IGF0dGVtcHQgPCBNQVhfU1VSVklWQUxfR0VORVJBVElPTl9BVFRFTVBUUzsgYXR0ZW1wdCsrKSB7XG4gICAgY29uc3QgcHJlZCA9IHByZWRpY3RUaGlua2luZ1R1cm4oc3RhdGUpO1xuICAgIGlmIChwcmVkLmVsaW1pbmF0ZWRBbGllbklkcy5zaXplIDwgdG90YWxBbGllbnMpIHtcbiAgICAgIHJldHVybiBzdGF0ZTtcbiAgICB9XG4gICAgYXNzaWduVHVybkRlc3RpbmF0aW9ucyhzdGF0ZSk7XG4gIH1cbiAgcmV0dXJuIHN0YXRlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFB1enpsZVN0YXRlKFxuICBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgPSAncGxheWluZycsXG4gIG1vZGU6IEdhbWVNb2RlID0gJ2ludmFzaW9uJyxcbik6IFB1enpsZVN0YXRlIHtcbiAgaWYgKG1vZGUgPT09ICdzdXJ2aXZhbCcpIHtcbiAgICByZXR1cm4gY3JlYXRlU3Vydml2YWxJbml0aWFsU3RhdGUoc2NyZWVuKTtcbiAgfVxuXG4gIGNvbnN0IHN0YXRlID0gYnVpbGRSYW5kb21Jbml0aWFsU3RhdGUoc2NyZWVuKTtcbiAgaWYgKGZpbmRUdXJuMVNvbHV0aW9uKHN0YXRlLCBUVVJOMV9NQVhfU09MVVRJT05fT1BTKSAhPT0gbnVsbCkge1xuICAgIHJldHVybiBzdGF0ZTtcbiAgfVxuXG4gIGZvciAobGV0IGF0dGVtcHQgPSAxOyBhdHRlbXB0IDwgTUFYX1RVUk4xX0dFTkVSQVRJT05fQVRURU1QVFM7IGF0dGVtcHQrKykge1xuICAgIGlmIChhdHRlbXB0ICUgMzIgPT09IDApIHtcbiAgICAgIGNvbnN0IHJlc2h1ZmZsZWQgPSBidWlsZFJhbmRvbUluaXRpYWxTdGF0ZShzY3JlZW4pO1xuICAgICAgaWYgKGZpbmRUdXJuMVNvbHV0aW9uKHJlc2h1ZmZsZWQsIFRVUk4xX01BWF9TT0xVVElPTl9PUFMpICE9PSBudWxsKSB7XG4gICAgICAgIHJldHVybiByZXNodWZmbGVkO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBhc3NpZ25UdXJuRGVzdGluYXRpb25zKHN0YXRlKTtcbiAgICAgIGlmIChmaW5kVHVybjFTb2x1dGlvbihzdGF0ZSwgVFVSTjFfTUFYX1NPTFVUSU9OX09QUykgIT09IG51bGwpIHtcbiAgICAgICAgcmV0dXJuIHN0YXRlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIERldGVybWluaXN0aWMgc2FmZSBmYWxsYmFjazogY3ljbGljIHNoaWZ0ICgrMSBtb2QgOSkgcHV0cyAxIGNoYXJhY3RlciBpbiBlYWNoIHJvb20gKDAgYnJlZWRpbmcsIDEgaW52YXNpb24gaW4gMCBvcHMpXG4gIHN0YXRlLmJsb2NrZWRSb2Fkcy5jbGVhcigpO1xuICBmb3IgKGNvbnN0IGNoIG9mIHN0YXRlLmNoYXJhY3RlcnMpIHtcbiAgICBjb25zdCBkZXN0ID0gKCgoY2gucm9vbSAlIDkpICsgMSkgYXMgUm9vbUlkKTtcbiAgICBjaC5uZXdseUJvcm4gPSBmYWxzZTtcbiAgICBjaC5yZWRpcmVjdGVkVGhpc1R1cm4gPSBmYWxzZTtcbiAgICBjaC50YXJnZXRSb29tID0gZGVzdDtcbiAgICBjaC5pbml0aWFsVGFyZ2V0Um9vbSA9IGRlc3Q7XG4gICAgY2gucm91dGUgPSBmaW5kU2hvcnRlc3RQYXRoKGNoLnJvb20sIGRlc3QpO1xuICAgIGNoLmluaXRpYWxSb3V0ZSA9IFsuLi5jaC5yb3V0ZV07XG4gICAgY2guYWxpZW5PcmRlciA9IGNoLmtpbmQgPT09ICdhbGllbicgPyAxIDogMDtcbiAgfVxuICByZXR1cm4gc3RhdGU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhc3NpZ25UdXJuRGVzdGluYXRpb25zKHN0YXRlOiBQdXp6bGVTdGF0ZSk6IHZvaWQge1xuICAvLyBDbGVhciB0dXJuLW9ubHkgcm9hZGJsb2NrcyBhbmQgbmV3Ym9ybiBmbGFncyB3aGVuIGEgbmV3IFRoaW5raW5nIFBoYXNlIHN0YXJ0c1xuICBzdGF0ZS5ibG9ja2VkUm9hZHMuY2xlYXIoKTtcblxuICBsZXQgYWxpZW5PcmRlckNvdW50ZXIgPSAxO1xuICAvLyBTaHVmZmxlIGFsaWVuIG9yZGVyIGVhY2ggdHVybiB3aGVuIG11bHRpcGxlIGFsaWVucyBleGlzdCBzbyB0dXJuIG9yZGVyIGlzIGdlbnVpbmVseSB2YXJpZWQgJiBtZWFuaW5nZnVsXG4gIGNvbnN0IGFsaWVucyA9IHNodWZmbGUoc3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ2FsaWVuJykpO1xuICBjb25zdCBhbGllbk9yZGVyTWFwID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBhbCBvZiBhbGllbnMpIHtcbiAgICBhbGllbk9yZGVyTWFwLnNldChhbC5pZCwgYWxpZW5PcmRlckNvdW50ZXIrKyk7XG4gIH1cblxuICBmb3IgKGNvbnN0IGNoIG9mIHN0YXRlLmNoYXJhY3RlcnMpIHtcbiAgICBjaC5uZXdseUJvcm4gPSBmYWxzZTtcbiAgICBjaC5yZWRpcmVjdGVkVGhpc1R1cm4gPSBmYWxzZTtcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gQUxMX1JPT01TLmZpbHRlcigocikgPT4gciAhPT0gY2gucm9vbSk7XG4gICAgbGV0IGRlc3Q6IFJvb21JZDtcbiAgICBsZXQgcm91dGU6IFJvb21JZFtdO1xuXG4gICAgaWYgKHN0YXRlLm1vZGUgPT09ICdzdXJ2aXZhbCcgJiYgY2gua2luZCA9PT0gJ2FsaWVuJyAmJiBzdGF0ZS50cmFwcy5zaXplID4gMCkge1xuICAgICAgY29uc3Qgc2FmZURlc3RzID0gZ2V0U2FmZVJlYWNoYWJsZVJvb21zKGNoLnJvb20sIHN0YXRlLnRyYXBzKTtcbiAgICAgIGlmIChzYWZlRGVzdHMubGVuZ3RoID4gMCkge1xuICAgICAgICBkZXN0ID0gc2FmZURlc3RzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHNhZmVEZXN0cy5sZW5ndGgpXTtcbiAgICAgICAgcm91dGUgPVxuICAgICAgICAgIGZpbmRTaG9ydGVzdFBhdGhBdm9pZGluZ1RyYXBzKGNoLnJvb20sIGRlc3QsIHN0YXRlLnRyYXBzKSA/P1xuICAgICAgICAgIGZpbmRNaW5UcmFwUGF0aChjaC5yb29tLCBkZXN0LCBzdGF0ZS50cmFwcyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkZXN0ID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgICByb3V0ZSA9IGZpbmRNaW5UcmFwUGF0aChjaC5yb29tLCBkZXN0LCBzdGF0ZS50cmFwcyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGRlc3QgPSBjYW5kaWRhdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNhbmRpZGF0ZXMubGVuZ3RoKV07XG4gICAgICByb3V0ZSA9IGZpbmRTaG9ydGVzdFBhdGgoY2gucm9vbSwgZGVzdCk7XG4gICAgfVxuXG4gICAgY2gudGFyZ2V0Um9vbSA9IGRlc3Q7XG4gICAgY2guaW5pdGlhbFRhcmdldFJvb20gPSBkZXN0O1xuICAgIGNoLnJvdXRlID0gcm91dGU7XG4gICAgY2guaW5pdGlhbFJvdXRlID0gWy4uLnJvdXRlXTtcbiAgICBjaC5hbGllbk9yZGVyID0gY2gua2luZCA9PT0gJ2FsaWVuJyA/IChhbGllbk9yZGVyTWFwLmdldChjaC5pZCkgPz8gMSkgOiAwO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYW5CbG9ja1JvYWQoc3RhdGU6IFB1enpsZVN0YXRlLCBrZXk6IFJvYWRLZXkpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gIGlmIChzdGF0ZS5waGFzZSAhPT0gJ3RoaW5raW5nJyB8fCBzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSB9O1xuICB9XG4gIGlmIChzdGF0ZS5ibG9ja2VkUm9hZHMuaGFzKGtleSkpIHtcbiAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1x1NUMwMVx1OTM5Nlx1NkUwOFx1MzA3Rlx1MzA2N1x1MzA1OScgfTtcbiAgfVxuICBpZiAoc3RhdGUub3BlcmF0aW9uc1VzZWQgPj0gc3RhdGUubWF4T3BlcmF0aW9ucykge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgXHU2NENEXHU0RjVDXHU1NkRFXHU2NTcwXHUzMDRDXHU0RTBBXHU5NjUwXHVGRjA4JHtzdGF0ZS5tYXhPcGVyYXRpb25zfVx1NTZERVx1RkYwOVx1MzA2N1x1MzA1OWAgfTtcbiAgfVxuICByZXR1cm4geyBvazogdHJ1ZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmxvY2tSb2FkKHN0YXRlOiBQdXp6bGVTdGF0ZSwga2V5OiBSb2FkS2V5KTogeyBvazogYm9vbGVhbjsgcmVhc29uPzogc3RyaW5nIH0ge1xuICBjb25zdCBjaGVjayA9IGNhbkJsb2NrUm9hZChzdGF0ZSwga2V5KTtcbiAgaWYgKCFjaGVjay5vaykgcmV0dXJuIGNoZWNrO1xuICBzdGF0ZS5ibG9ja2VkUm9hZHMuYWRkKGtleSk7XG4gIHN0YXRlLm9wZXJhdGlvbnNVc2VkICs9IDE7XG4gIHJldHVybiB7IG9rOiB0cnVlIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bmJsb2NrUm9hZChzdGF0ZTogUHV6emxlU3RhdGUsIGtleTogUm9hZEtleSk6IHsgb2s6IGJvb2xlYW47IHJlYXNvbj86IHN0cmluZyB9IHtcbiAgaWYgKHN0YXRlLnBoYXNlICE9PSAndGhpbmtpbmcnIHx8IHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlIH07XG4gIH1cbiAgaWYgKCFzdGF0ZS5ibG9ja2VkUm9hZHMuaGFzKGtleSkpIHtcbiAgICByZXR1cm4geyBvazogZmFsc2UgfTtcbiAgfVxuICBzdGF0ZS5ibG9ja2VkUm9hZHMuZGVsZXRlKGtleSk7XG4gIHN0YXRlLm9wZXJhdGlvbnNVc2VkID0gTWF0aC5tYXgoMCwgc3RhdGUub3BlcmF0aW9uc1VzZWQgLSAxKTtcbiAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZVJvYWRCbG9jayhcbiAgc3RhdGU6IFB1enpsZVN0YXRlLFxuICBrZXk6IFJvYWRLZXksXG4pOiB7IG9rOiBib29sZWFuOyBibG9ja2VkOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gIGlmIChzdGF0ZS5waGFzZSAhPT0gJ3RoaW5raW5nJyB8fCBzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgYmxvY2tlZDogc3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhrZXkpIH07XG4gIH1cbiAgaWYgKHN0YXRlLmJsb2NrZWRSb2Fkcy5oYXMoa2V5KSkge1xuICAgIGNvbnN0IHJlcyA9IHVuYmxvY2tSb2FkKHN0YXRlLCBrZXkpO1xuICAgIHJldHVybiB7IG9rOiByZXMub2ssIGJsb2NrZWQ6ICFyZXMub2ssIHJlYXNvbjogcmVzLnJlYXNvbiB9O1xuICB9XG4gIGNvbnN0IHJlcyA9IGJsb2NrUm9hZChzdGF0ZSwga2V5KTtcbiAgcmV0dXJuIHsgb2s6IHJlcy5vaywgYmxvY2tlZDogcmVzLm9rLCByZWFzb246IHJlcy5yZWFzb24gfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJvdXRlc0VxdWFsKGE/OiByZWFkb25seSBSb29tSWRbXSwgYj86IHJlYWRvbmx5IFJvb21JZFtdKTogYm9vbGVhbiB7XG4gIGlmICghYSB8fCAhYiB8fCBhLmxlbmd0aCAhPT0gYi5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBhLmxlbmd0aDsgaSsrKSB7XG4gICAgaWYgKGFbaV0gIT09IGJbaV0pIHJldHVybiBmYWxzZTtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUm91dGVQcmVmaXgocHJlZml4OiByZWFkb25seSBSb29tSWRbXSwgZnVsbFJvdXRlPzogcmVhZG9ubHkgUm9vbUlkW10pOiBib29sZWFuIHtcbiAgaWYgKCFmdWxsUm91dGUgfHwgcHJlZml4Lmxlbmd0aCA9PT0gMCB8fCBwcmVmaXgubGVuZ3RoID4gZnVsbFJvdXRlLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHByZWZpeC5sZW5ndGg7IGkrKykge1xuICAgIGlmIChwcmVmaXhbaV0gIT09IGZ1bGxSb3V0ZVtpXSkgcmV0dXJuIGZhbHNlO1xuICB9XG4gIHJldHVybiB0cnVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNWYWxpZFJvdXRlKFxuICByb3V0ZTogcmVhZG9ubHkgUm9vbUlkW10sXG4gIHN0YXJ0Um9vbTogUm9vbUlkLFxuICB0YXJnZXRSb29tPzogUm9vbUlkLFxuKTogYm9vbGVhbiB7XG4gIGlmIChyb3V0ZS5sZW5ndGggPCAyKSByZXR1cm4gZmFsc2U7XG4gIGlmIChyb3V0ZVswXSAhPT0gc3RhcnRSb29tKSByZXR1cm4gZmFsc2U7XG4gIGlmICh0YXJnZXRSb29tICE9PSB1bmRlZmluZWQgJiYgcm91dGVbcm91dGUubGVuZ3RoIC0gMV0gIT09IHRhcmdldFJvb20pIHJldHVybiBmYWxzZTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCByb3V0ZS5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBpZiAoIU5FSUdIQk9SU1tyb3V0ZVtpXV0/LmluY2x1ZGVzKHJvdXRlW2kgKyAxXSkpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG5cbmZ1bmN0aW9uIGZpbmRCZXN0QnJpZGdlUGF0aChcbiAgZnJvbTogUm9vbUlkLFxuICB0bzogUm9vbUlkLFxuICBhdm9pZFJvb21zOiBSZWFkb25seVNldDxSb29tSWQ+LFxuICBzY29yZUNhbmRpZGF0ZT86IChyb29tOiBSb29tSWQpID0+IG51bWJlcixcbik6IFJvb21JZFtdIHtcbiAgaWYgKGZyb20gPT09IHRvKSByZXR1cm4gW2Zyb21dO1xuICBjb25zdCBxdWV1ZTogUm9vbUlkW11bXSA9IFtbZnJvbV1dO1xuICBjb25zdCB2aXNpdGVkID0gbmV3IFNldDxSb29tSWQ+KFtmcm9tXSk7XG5cbiAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBwYXRoID0gcXVldWUuc2hpZnQoKSE7XG4gICAgY29uc3QgY3VyciA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcbiAgICBjb25zdCBuZWlnaGJvcnMgPSBbLi4uTkVJR0hCT1JTW2N1cnJdXS5zb3J0KChhLCBiKSA9PiB7XG4gICAgICBjb25zdCBhdm9pZEEgPSBhdm9pZFJvb21zLmhhcyhhKSAmJiBhICE9PSB0byA/IDEgOiAwO1xuICAgICAgY29uc3QgYXZvaWRCID0gYXZvaWRSb29tcy5oYXMoYikgJiYgYiAhPT0gdG8gPyAxIDogMDtcbiAgICAgIGlmIChhdm9pZEEgIT09IGF2b2lkQikgcmV0dXJuIGF2b2lkQSAtIGF2b2lkQjtcbiAgICAgIGlmIChzY29yZUNhbmRpZGF0ZSkge1xuICAgICAgICBjb25zdCBkaWZmID0gc2NvcmVDYW5kaWRhdGUoYSkgLSBzY29yZUNhbmRpZGF0ZShiKTtcbiAgICAgICAgaWYgKE1hdGguYWJzKGRpZmYpID4gMWUtNCkgcmV0dXJuIGRpZmY7XG4gICAgICB9XG4gICAgICByZXR1cm4gYSAtIGI7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IG5leHQgb2YgbmVpZ2hib3JzKSB7XG4gICAgICBpZiAobmV4dCA9PT0gdG8pIHtcbiAgICAgICAgcmV0dXJuIFsuLi5wYXRoLCBuZXh0XTtcbiAgICAgIH1cbiAgICAgIGlmICghdmlzaXRlZC5oYXMobmV4dCkpIHtcbiAgICAgICAgdmlzaXRlZC5hZGQobmV4dCk7XG4gICAgICAgIHF1ZXVlLnB1c2goWy4uLnBhdGgsIG5leHRdKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIFtmcm9tXTtcbn1cblxuLyoqXG4gKiBBZHZhbmNlcyBhIGRyYWdnZWQgYWxpZW4ncyBvcnRob2dvbmFsIHBhdGggdG8gYGhvdmVyZWRSb29tYC5cbiAqIC0gQXBwZW5kcyBhZGphY2VudCByb29tcy5cbiAqIC0gQmFja3RyYWNrcy90cmltcyBjbGVhbmx5IHdoZW4gZHJhZ2dpbmcgYmFjayB0byBhbiBlYXJsaWVyIHJvb20gb3Igc3RhcnQgcm9vbS5cbiAqIC0gSW50ZXJwb2xhdGVzIHZhbGlkIG9ydGhvZ29uYWwgcm9vbXMgaWYgcG9pbnRlciBza2lwcGVkIGRpYWdvbmFsbHkvZmFzdC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFkdmFuY2VEcmFnUGF0aChcbiAgY3VycmVudFBhdGg6IHJlYWRvbmx5IFJvb21JZFtdLFxuICBob3ZlcmVkUm9vbTogUm9vbUlkLFxuICBzdGFydFJvb206IFJvb21JZCxcbiAgc2NvcmVDYW5kaWRhdGU/OiAocm9vbTogUm9vbUlkKSA9PiBudW1iZXIsXG4pOiBSb29tSWRbXSB7XG4gIGxldCBwYXRoOiBSb29tSWRbXSA9XG4gICAgY3VycmVudFBhdGgubGVuZ3RoID4gMCAmJiBjdXJyZW50UGF0aFswXSA9PT0gc3RhcnRSb29tID8gWy4uLmN1cnJlbnRQYXRoXSA6IFtzdGFydFJvb21dO1xuICBjb25zdCBsYXN0Um9vbSA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcblxuICBpZiAoaG92ZXJlZFJvb20gPT09IGxhc3RSb29tKSB7XG4gICAgcmV0dXJuIHBhdGg7XG4gIH1cblxuICBpZiAoaG92ZXJlZFJvb20gPT09IHN0YXJ0Um9vbSkge1xuICAgIHJldHVybiBbc3RhcnRSb29tXTtcbiAgfVxuXG4gIGNvbnN0IGV4aXN0aW5nSWR4ID0gcGF0aC5pbmRleE9mKGhvdmVyZWRSb29tKTtcbiAgaWYgKGV4aXN0aW5nSWR4ICE9PSAtMSkge1xuICAgIHJldHVybiBwYXRoLnNsaWNlKDAsIGV4aXN0aW5nSWR4ICsgMSk7XG4gIH1cblxuICBpZiAoTkVJR0hCT1JTW2xhc3RSb29tXS5pbmNsdWRlcyhob3ZlcmVkUm9vbSkpIHtcbiAgICBwYXRoLnB1c2goaG92ZXJlZFJvb20pO1xuICAgIHJldHVybiBwYXRoO1xuICB9XG5cbiAgLy8gTm9uLWFkamFjZW50IGp1bXA6IGJyaWRnZSB0aHJvdWdoIG9ydGhvZ29uYWwgbmVpZ2hib3JzXG4gIGNvbnN0IGF2b2lkID0gbmV3IFNldDxSb29tSWQ+KHBhdGgpO1xuICBjb25zdCBicmlkZ2UgPSBmaW5kQmVzdEJyaWRnZVBhdGgobGFzdFJvb20sIGhvdmVyZWRSb29tLCBhdm9pZCwgc2NvcmVDYW5kaWRhdGUpO1xuICBmb3IgKGxldCBpID0gMTsgaSA8IGJyaWRnZS5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHN0ZXAgPSBicmlkZ2VbaV07XG4gICAgY29uc3QgaWR4ID0gcGF0aC5pbmRleE9mKHN0ZXApO1xuICAgIGlmIChpZHggIT09IC0xKSB7XG4gICAgICBwYXRoID0gcGF0aC5zbGljZSgwLCBpZHggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcGF0aC5wdXNoKHN0ZXApO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcGF0aDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldENvbnRyb2xsYWJsZUtpbmQobW9kZTogR2FtZU1vZGUpOiBDaGFyYWN0ZXJLaW5kIHwgbnVsbCB7XG4gIHJldHVybiBtb2RlID09PSAnc3Vydml2YWwnID8gbnVsbCA6ICdhbGllbic7XG59XG5cbmZ1bmN0aW9uIHJlZGlyZWN0VW5pdChcbiAgc3RhdGU6IFB1enpsZVN0YXRlLFxuICBjaGFySWQ6IHN0cmluZyxcbiAgZXhwZWN0ZWRLaW5kOiBDaGFyYWN0ZXJLaW5kLFxuICBuZXdUYXJnZXQ6IFJvb21JZCxcbiAgY3VzdG9tUm91dGU/OiBSb29tSWRbXSxcbik6IHsgb2s6IGJvb2xlYW47IG9wRGVsdGE/OiBudW1iZXI7IHJlYXNvbj86IHN0cmluZyB9IHtcbiAgaWYgKHN0YXRlLnBoYXNlICE9PSAndGhpbmtpbmcnIHx8IHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlIH07XG4gIH1cbiAgY29uc3QgdW5pdCA9IHN0YXRlLmNoYXJhY3RlcnMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2hhcklkICYmIGMua2luZCA9PT0gZXhwZWN0ZWRLaW5kKTtcbiAgaWYgKCF1bml0KSByZXR1cm4geyBvazogZmFsc2UgfTtcbiAgaWYgKG5ld1RhcmdldCA9PT0gdW5pdC5yb29tKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdcdTRFQ0FcdTMwNDRcdTMwOEJcdTkwRThcdTVDNEJcdTMwNkZcdTYzMDdcdTVCOUFcdTMwNjdcdTMwNERcdTMwN0VcdTMwNUJcdTMwOTMnIH07XG4gIH1cbiAgaWYgKGN1c3RvbVJvdXRlICE9PSB1bmRlZmluZWQgJiYgIWlzVmFsaWRSb3V0ZShjdXN0b21Sb3V0ZSwgdW5pdC5yb29tLCBuZXdUYXJnZXQpKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdcdTcxMjFcdTUyQjlcdTMwNkFcdTc5RkJcdTUyRDVcdTdENENcdThERUZcdTMwNjdcdTMwNTknIH07XG4gIH1cblxuICBjb25zdCBpbml0aWFsVGFyZ2V0ID0gdW5pdC5pbml0aWFsVGFyZ2V0Um9vbSA/PyB1bml0LnRhcmdldFJvb207XG4gIGNvbnN0IGluaXRpYWxSb3V0ZSA9IHVuaXQuaW5pdGlhbFJvdXRlO1xuXG4gIGxldCBuZXh0Um91dGU6IFJvb21JZFtdO1xuICBpZiAoY3VzdG9tUm91dGUgIT09IHVuZGVmaW5lZCkge1xuICAgIG5leHRSb3V0ZSA9IFsuLi5jdXN0b21Sb3V0ZV07XG4gIH0gZWxzZSBpZiAoXG4gICAgaW5pdGlhbFRhcmdldCAhPT0gbnVsbCAmJlxuICAgIG5ld1RhcmdldCA9PT0gaW5pdGlhbFRhcmdldCAmJlxuICAgIGluaXRpYWxSb3V0ZSAmJlxuICAgIGluaXRpYWxSb3V0ZVswXSA9PT0gdW5pdC5yb29tICYmXG4gICAgaW5pdGlhbFJvdXRlW2luaXRpYWxSb3V0ZS5sZW5ndGggLSAxXSA9PT0gbmV3VGFyZ2V0XG4gICkge1xuICAgIG5leHRSb3V0ZSA9IFsuLi5pbml0aWFsUm91dGVdO1xuICB9IGVsc2Uge1xuICAgIG5leHRSb3V0ZSA9IGZpbmRTaG9ydGVzdFBhdGgodW5pdC5yb29tLCBuZXdUYXJnZXQpO1xuICB9XG5cbiAgaWYgKGN1c3RvbVJvdXRlICE9PSB1bmRlZmluZWQpIHtcbiAgICBpZiAobmV3VGFyZ2V0ID09PSB1bml0LnRhcmdldFJvb20gJiYgcm91dGVzRXF1YWwobmV4dFJvdXRlLCB1bml0LnJvdXRlKSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdcdTMwNTlcdTMwNjdcdTMwNkJcdTU0MENcdTMwNThcdTdENENcdThERUZcdTMwNkJcdTYzMDdcdTVCOUFcdTZFMDhcdTMwN0ZcdTMwNjdcdTMwNTknIH07XG4gICAgfVxuICB9IGVsc2UgaWYgKG5ld1RhcmdldCA9PT0gdW5pdC50YXJnZXRSb29tKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdcdTMwNTlcdTMwNjdcdTMwNkJcdTg4NENcdTMwNERcdTUxNDhcdTMwNkJcdTYzMDdcdTVCOUFcdTZFMDhcdTMwN0ZcdTMwNjdcdTMwNTknIH07XG4gIH1cblxuICBjb25zdCB3YXNSZWRpcmVjdGVkID1cbiAgICB1bml0LnJlZGlyZWN0ZWRUaGlzVHVybiB8fFxuICAgIChpbml0aWFsVGFyZ2V0ICE9PSBudWxsICYmXG4gICAgICAodW5pdC50YXJnZXRSb29tICE9PSBpbml0aWFsVGFyZ2V0IHx8XG4gICAgICAgIChpbml0aWFsUm91dGUgIT09IHVuZGVmaW5lZCAmJiAhcm91dGVzRXF1YWwodW5pdC5yb3V0ZSwgaW5pdGlhbFJvdXRlKSkpKTtcblxuICBjb25zdCB3aWxsQmVSZWRpcmVjdGVkID1cbiAgICBpbml0aWFsVGFyZ2V0ICE9PSBudWxsICYmXG4gICAgKG5ld1RhcmdldCAhPT0gaW5pdGlhbFRhcmdldCB8fFxuICAgICAgKGluaXRpYWxSb3V0ZSAhPT0gdW5kZWZpbmVkICYmICFyb3V0ZXNFcXVhbChuZXh0Um91dGUsIGluaXRpYWxSb3V0ZSkpKTtcblxuICBjb25zdCBvcERlbHRhID0gKHdpbGxCZVJlZGlyZWN0ZWQgPyAxIDogMCkgLSAod2FzUmVkaXJlY3RlZCA/IDEgOiAwKTtcblxuICBpZiAob3BEZWx0YSA+IDAgJiYgc3RhdGUub3BlcmF0aW9uc1VzZWQgKyBvcERlbHRhID4gc3RhdGUubWF4T3BlcmF0aW9ucykge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgXHU2NENEXHU0RjVDXHU1NkRFXHU2NTcwXHUzMDRDXHU0RTBBXHU5NjUwXHVGRjA4JHtzdGF0ZS5tYXhPcGVyYXRpb25zfVx1NTZERVx1RkYwOVx1MzA2N1x1MzA1OWAgfTtcbiAgfVxuXG4gIHVuaXQudGFyZ2V0Um9vbSA9IG5ld1RhcmdldDtcbiAgdW5pdC5yb3V0ZSA9IG5leHRSb3V0ZTtcbiAgdW5pdC5yZWRpcmVjdGVkVGhpc1R1cm4gPSB3aWxsQmVSZWRpcmVjdGVkO1xuICBzdGF0ZS5vcGVyYXRpb25zVXNlZCA9IE1hdGgubWF4KDAsIHN0YXRlLm9wZXJhdGlvbnNVc2VkICsgb3BEZWx0YSk7XG4gIHJldHVybiB7IG9rOiB0cnVlLCBvcERlbHRhIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWRpcmVjdEFsaWVuKFxuICBzdGF0ZTogUHV6emxlU3RhdGUsXG4gIGFsaWVuSWQ6IHN0cmluZyxcbiAgbmV3VGFyZ2V0OiBSb29tSWQsXG4gIGN1c3RvbVJvdXRlPzogUm9vbUlkW10sXG4pOiB7IG9rOiBib29sZWFuOyBvcERlbHRhPzogbnVtYmVyOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gIGlmIChzdGF0ZS5tb2RlID09PSAnc3Vydml2YWwnKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlIH07XG4gIH1cbiAgcmV0dXJuIHJlZGlyZWN0VW5pdChzdGF0ZSwgYWxpZW5JZCwgJ2FsaWVuJywgbmV3VGFyZ2V0LCBjdXN0b21Sb3V0ZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWRpcmVjdEh1bWFuKFxuICBzdGF0ZTogUHV6emxlU3RhdGUsXG4gIGh1bWFuSWQ6IHN0cmluZyxcbiAgbmV3VGFyZ2V0OiBSb29tSWQsXG4gIGN1c3RvbVJvdXRlPzogUm9vbUlkW10sXG4pOiB7IG9rOiBib29sZWFuOyBvcERlbHRhPzogbnVtYmVyOyByZWFzb24/OiBzdHJpbmcgfSB7XG4gIC8vIERpcmVjdCBkZXN0aW5hdGlvbiBjb250cm9sIG9mIGh1bWFucyBpcyBkaXNhYmxlZCBpbiBTdXJ2aXZhbCBTdHJhdGVneSAoYW5kIEludmFzaW9uIFN0cmF0ZWd5KVxuICB2b2lkIHN0YXRlO1xuICB2b2lkIGh1bWFuSWQ7XG4gIHZvaWQgbmV3VGFyZ2V0O1xuICB2b2lkIGN1c3RvbVJvdXRlO1xuICByZXR1cm4geyBvazogZmFsc2UgfTtcbn1cblxuXG5leHBvcnQgaW50ZXJmYWNlIFRoaW5raW5nUHJlZGljdGlvbiB7XG4gIGh1bWFuRWZmZWN0aXZlUm9vbXM6IE1hcDxzdHJpbmcsIFJvb21JZD47XG4gIGFsaWVuRWZmZWN0aXZlUm9vbXM6IE1hcDxzdHJpbmcsIFJvb21JZD47XG4gIGVsaW1pbmF0ZWRBbGllbklkczogU2V0PHN0cmluZz47XG4gIGJpcnRoUm9vbXM6IFNldDxSb29tSWQ+O1xuICBicmVlZGluZ0h1bWFuSWRzOiBTZXQ8c3RyaW5nPjtcbn1cblxuLyoqXG4gKiBTcGxpdHMgYSBodW1hbidzIHBsYW5uZWQgcm91dGUgYXQgdGhlIGZpcnN0IGJsb2NrZWQgcm9hZCB0byBmaW5kIHRoZWlyIGVmZmVjdGl2ZSBkZXN0aW5hdGlvbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEVmZmVjdGl2ZUh1bWFuUm91dGUoXG4gIGNoOiBDaGFyYWN0ZXJTdGF0ZSxcbiAgYmxvY2tlZFJvYWRzOiBSZWFkb25seVNldDxSb2FkS2V5Pixcbik6IHsgcmVhY2hhYmxlUm91dGU6IFJvb21JZFtdOyBibG9ja2VkVGFpbDogUm9vbUlkW107IGVmZmVjdGl2ZVJvb206IFJvb21JZCB9IHtcbiAgaWYgKGNoLnJvdXRlLmxlbmd0aCA8PSAxKSB7XG4gICAgcmV0dXJuIHsgcmVhY2hhYmxlUm91dGU6IFtjaC5yb29tXSwgYmxvY2tlZFRhaWw6IFtdLCBlZmZlY3RpdmVSb29tOiBjaC5yb29tIH07XG4gIH1cblxuICBsZXQgY3VycmVudFJvb20gPSBjaC5yb29tO1xuICBjb25zdCByZWFjaGFibGVSb3V0ZTogUm9vbUlkW10gPSBbY3VycmVudFJvb21dO1xuICBmb3IgKGxldCBpID0gMTsgaSA8IGNoLnJvdXRlLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgbmV4dFJvb20gPSBjaC5yb3V0ZVtpXTtcbiAgICBjb25zdCBrZXkgPSByb2FkS2V5KGN1cnJlbnRSb29tLCBuZXh0Um9vbSk7XG4gICAgaWYgKGJsb2NrZWRSb2Fkcy5oYXMoa2V5KSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcmVhY2hhYmxlUm91dGUsXG4gICAgICAgIGJsb2NrZWRUYWlsOiBjaC5yb3V0ZS5zbGljZShpIC0gMSksXG4gICAgICAgIGVmZmVjdGl2ZVJvb206IGN1cnJlbnRSb29tLFxuICAgICAgfTtcbiAgICB9XG4gICAgcmVhY2hhYmxlUm91dGUucHVzaChuZXh0Um9vbSk7XG4gICAgY3VycmVudFJvb20gPSBuZXh0Um9vbTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcmVhY2hhYmxlUm91dGUsXG4gICAgYmxvY2tlZFRhaWw6IFtdLFxuICAgIGVmZmVjdGl2ZVJvb206IGN1cnJlbnRSb29tLFxuICB9O1xufVxuXG4vKipcbiAqIFB1cmUgbm9uLW11dGF0aW5nIHByZWRpY3Rpb24gb2YgZWZmZWN0aXZlIGRlc3RpbmF0aW9ucyBhbmQgYnJlZWRpbmcgcm9vbXMgZHVyaW5nIHRoZSBUaGlua2luZyBQaGFzZS5cbiAqIE1pcnJvcnMgc2ltdWx0YW5lb3VzIHN0ZXAtYnktc3RlcCByZXNvbHZlTW92ZW1lbnRQaGFzZSArIGV2YWx1YXRlUmVzdWx0UGhhc2UgYmlydGggcnVsZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHByZWRpY3RUaGlua2luZ1R1cm4oc3RhdGU6IFB1enpsZVN0YXRlKTogVGhpbmtpbmdQcmVkaWN0aW9uIHtcbiAgY29uc3QgaHVtYW5FZmZlY3RpdmVSb29tcyA9IG5ldyBNYXA8c3RyaW5nLCBSb29tSWQ+KCk7XG4gIGNvbnN0IGFsaWVuRWZmZWN0aXZlUm9vbXMgPSBuZXcgTWFwPHN0cmluZywgUm9vbUlkPigpO1xuICBjb25zdCBlbGltaW5hdGVkQWxpZW5JZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgYmlydGhSb29tcyA9IG5ldyBTZXQ8Um9vbUlkPigpO1xuICBjb25zdCBicmVlZGluZ0h1bWFuSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgY29uc3Qgcm9hZGJsb2Nrc0FmZmVjdEh1bWFucyA9IHRydWU7XG4gIGNvbnN0IHJvYWRibG9ja3NBZmZlY3RBbGllbnMgPSBmYWxzZTtcblxuICBjb25zdCBzaW1UcmFwcyA9IG5ldyBTZXQ8Um9hZEtleT4oc3RhdGUudHJhcHMpO1xuICBjb25zdCBodW1hbnMgPSBzdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gYy5raW5kID09PSAnaHVtYW4nKTtcbiAgY29uc3QgYWxpZW5zID0gc3RhdGUuY2hhcmFjdGVyc1xuICAgIC5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ2FsaWVuJylcbiAgICAuc29ydCgoYSwgYikgPT4gYS5hbGllbk9yZGVyIC0gYi5hbGllbk9yZGVyKTtcblxuICBjb25zdCBodW1hblJ1bm5lcnMgPSBodW1hbnMubWFwKChoKSA9PiAoe1xuICAgIGNoOiBoLFxuICAgIGN1cnJlbnRSb29tOiBoLnJvb20sXG4gICAgc3RvcHBlZDogZmFsc2UsXG4gICAgcGxhY2VkVHJhcFRoaXNUdXJuOiBmYWxzZSxcbiAgfSkpO1xuXG4gIGNvbnN0IGFsaWVuUnVubmVycyA9IGFsaWVucy5tYXAoKGFsKSA9PiAoe1xuICAgIGNoOiBhbCxcbiAgICBjdXJyZW50Um9vbTogYWwucm9vbSxcbiAgICBzdG9wcGVkOiBmYWxzZSxcbiAgICBlbGltaW5hdGVkOiBmYWxzZSxcbiAgfSkpO1xuXG4gIGNvbnN0IG1heFN0ZXBzID0gTWF0aC5tYXgoXG4gICAgMCxcbiAgICAuLi5odW1hbnMubWFwKChoKSA9PiBNYXRoLm1heCgwLCBoLnJvdXRlLmxlbmd0aCAtIDEpKSxcbiAgICAuLi5hbGllbnMubWFwKChhbCkgPT4gTWF0aC5tYXgoMCwgYWwucm91dGUubGVuZ3RoIC0gMSkpLFxuICApO1xuXG4gIGZvciAobGV0IHN0ZXBJZHggPSAwOyBzdGVwSWR4IDwgbWF4U3RlcHM7IHN0ZXBJZHgrKykge1xuICAgIC8vIDEuIEh1bWFucyBhZHZhbmNlIDEgc3RlcCAoYWxlcnRlZCBodW1hbnMgcGxhY2UgYSB0cmFwIG9uIHRoZWlyIGZpcnN0IGNyb3NzZWQgcm9hZClcbiAgICBmb3IgKGNvbnN0IGhyIG9mIGh1bWFuUnVubmVycykge1xuICAgICAgaWYgKGhyLnN0b3BwZWQgfHwgc3RlcElkeCArIDEgPj0gaHIuY2gucm91dGUubGVuZ3RoKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG5leHRSb29tID0gaHIuY2gucm91dGVbc3RlcElkeCArIDFdO1xuICAgICAgY29uc3Qga2V5ID0gcm9hZEtleShoci5jdXJyZW50Um9vbSwgbmV4dFJvb20pO1xuICAgICAgaWYgKHJvYWRibG9ja3NBZmZlY3RIdW1hbnMgJiYgc3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhrZXkpKSB7XG4gICAgICAgIGhyLnN0b3BwZWQgPSB0cnVlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChoci5jaC5hbGVydGVkICYmICFoci5wbGFjZWRUcmFwVGhpc1R1cm4pIHtcbiAgICAgICAgaHIucGxhY2VkVHJhcFRoaXNUdXJuID0gdHJ1ZTtcbiAgICAgICAgc2ltVHJhcHMuYWRkKGtleSk7XG4gICAgICB9XG4gICAgICBoci5jdXJyZW50Um9vbSA9IG5leHRSb29tO1xuICAgIH1cblxuICAgIC8vIDIuIEFsaWVucyBhZHZhbmNlIDEgc3RlcCBzaW11bHRhbmVvdXNseSAob3JkZXJlZCBieSBhbGllbk9yZGVyIGZvciBzYW1lLXN0ZXAgdHJhcCB0aWVzKVxuICAgIGZvciAoY29uc3QgYXIgb2YgYWxpZW5SdW5uZXJzKSB7XG4gICAgICBpZiAoYXIuZWxpbWluYXRlZCB8fCBhci5zdG9wcGVkIHx8IHN0ZXBJZHggKyAxID49IGFyLmNoLnJvdXRlLmxlbmd0aCkgY29udGludWU7XG4gICAgICBjb25zdCBuZXh0Um9vbSA9IGFyLmNoLnJvdXRlW3N0ZXBJZHggKyAxXTtcbiAgICAgIGNvbnN0IGtleSA9IHJvYWRLZXkoYXIuY3VycmVudFJvb20sIG5leHRSb29tKTtcbiAgICAgIGlmIChyb2FkYmxvY2tzQWZmZWN0QWxpZW5zICYmIHN0YXRlLmJsb2NrZWRSb2Fkcy5oYXMoa2V5KSkge1xuICAgICAgICBhci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAoc2ltVHJhcHMuaGFzKGtleSkpIHtcbiAgICAgICAgc2ltVHJhcHMuZGVsZXRlKGtleSk7XG4gICAgICAgIGFyLmVsaW1pbmF0ZWQgPSB0cnVlO1xuICAgICAgICBlbGltaW5hdGVkQWxpZW5JZHMuYWRkKGFyLmNoLmlkKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBhci5jdXJyZW50Um9vbSA9IG5leHRSb29tO1xuICAgIH1cbiAgfVxuXG4gIGZvciAoY29uc3QgaHIgb2YgaHVtYW5SdW5uZXJzKSB7XG4gICAgaHVtYW5FZmZlY3RpdmVSb29tcy5zZXQoaHIuY2guaWQsIGhyLmN1cnJlbnRSb29tKTtcbiAgfVxuICBmb3IgKGNvbnN0IGFyIG9mIGFsaWVuUnVubmVycykge1xuICAgIGlmICghYXIuZWxpbWluYXRlZCkge1xuICAgICAgYWxpZW5FZmZlY3RpdmVSb29tcy5zZXQoYXIuY2guaWQsIGFyLmN1cnJlbnRSb29tKTtcbiAgICB9XG4gIH1cblxuICBmb3IgKGNvbnN0IHJvb20gb2YgQUxMX1JPT01TKSB7XG4gICAgY29uc3Qgcm9vbUh1bWFucyA9IGh1bWFucy5maWx0ZXIoKGgpID0+IGh1bWFuRWZmZWN0aXZlUm9vbXMuZ2V0KGguaWQpID09PSByb29tKTtcbiAgICBjb25zdCByb29tQWxpZW5Db3VudCA9IGFsaWVucy5maWx0ZXIoXG4gICAgICAoYWwpID0+ICFlbGltaW5hdGVkQWxpZW5JZHMuaGFzKGFsLmlkKSAmJiBhbGllbkVmZmVjdGl2ZVJvb21zLmdldChhbC5pZCkgPT09IHJvb20sXG4gICAgKS5sZW5ndGg7XG5cbiAgICBpZiAocm9vbUFsaWVuQ291bnQgPT09IDAgJiYgcm9vbUh1bWFucy5sZW5ndGggPT09IDIpIHtcbiAgICAgIGJpcnRoUm9vbXMuYWRkKHJvb20pO1xuICAgICAgZm9yIChjb25zdCBoIG9mIHJvb21IdW1hbnMpIHtcbiAgICAgICAgYnJlZWRpbmdIdW1hbklkcy5hZGQoaC5pZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBodW1hbkVmZmVjdGl2ZVJvb21zLFxuICAgIGFsaWVuRWZmZWN0aXZlUm9vbXMsXG4gICAgZWxpbWluYXRlZEFsaWVuSWRzLFxuICAgIGJpcnRoUm9vbXMsXG4gICAgYnJlZWRpbmdIdW1hbklkcyxcbiAgfTtcbn1cblxuLyoqXG4gKiBSZXNvbHZlcyB0aGUgTW92ZW1lbnQgUGhhc2UgZGV0ZXJtaW5pc3RpY2FsbHkgc3RlcC1ieS1zdGVwIHdpdGggc2ltdWx0YW5lb3VzIGh1bWFuICYgYWxpZW4gbW92ZW1lbnQuXG4gKiBNdXRhdGVzIGNoYXJhY3RlciByb29tcyAmIHRyYXBzIGFuZCByZXR1cm5zIHRoZSBleGFjdCBNb3ZlbWVudFBsYW4gZm9yIHN5bmNocm9uaXplZCBhbmltYXRpb24gcGxheWJhY2suXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvbHZlTW92ZW1lbnRQaGFzZShzdGF0ZTogUHV6emxlU3RhdGUpOiBNb3ZlbWVudFBsYW4ge1xuICBzdGF0ZS5waGFzZSA9ICdtb3ZpbmcnO1xuXG4gIGNvbnN0IHJvYWRibG9ja3NBZmZlY3RIdW1hbnMgPSB0cnVlO1xuICBjb25zdCByb2FkYmxvY2tzQWZmZWN0QWxpZW5zID0gZmFsc2U7XG5cbiAgY29uc3QgaHVtYW5zID0gc3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ2h1bWFuJyk7XG4gIGNvbnN0IGFsaWVucyA9IHN0YXRlLmNoYXJhY3RlcnNcbiAgICAuZmlsdGVyKChjKSA9PiBjLmtpbmQgPT09ICdhbGllbicpXG4gICAgLnNvcnQoKGEsIGIpID0+IGEuYWxpZW5PcmRlciAtIGIuYWxpZW5PcmRlcik7XG5cbiAgY29uc3QgaHVtYW5SdW5uZXJzID0gaHVtYW5zLm1hcCgoaCkgPT4gKHtcbiAgICBjaDogaCxcbiAgICBzdGVwczogW10gYXMgSHVtYW5TdGVwW10sXG4gICAgY3VycmVudFJvb206IGgucm9vbSxcbiAgICBzdG9wcGVkOiBmYWxzZSxcbiAgICBwbGFjZWRUcmFwVGhpc1R1cm46IGZhbHNlLFxuICB9KSk7XG5cbiAgY29uc3QgYWxpZW5SdW5uZXJzID0gYWxpZW5zLm1hcCgoYWwpID0+ICh7XG4gICAgY2g6IGFsLFxuICAgIHN0ZXBzOiBbXSBhcyBBbGllblN0ZXBbXSxcbiAgICBjdXJyZW50Um9vbTogYWwucm9vbSxcbiAgICBzdG9wcGVkOiBmYWxzZSxcbiAgICBlbGltaW5hdGVkOiBmYWxzZSxcbiAgfSkpO1xuXG4gIGNvbnN0IGVsaW1pbmF0ZWRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgbWF4U3RlcHMgPSBNYXRoLm1heChcbiAgICAwLFxuICAgIC4uLmh1bWFucy5tYXAoKGgpID0+IE1hdGgubWF4KDAsIGgucm91dGUubGVuZ3RoIC0gMSkpLFxuICAgIC4uLmFsaWVucy5tYXAoKGFsKSA9PiBNYXRoLm1heCgwLCBhbC5yb3V0ZS5sZW5ndGggLSAxKSksXG4gICk7XG5cbiAgZm9yIChsZXQgc3RlcElkeCA9IDA7IHN0ZXBJZHggPCBtYXhTdGVwczsgc3RlcElkeCsrKSB7XG4gICAgLy8gMS4gSHVtYW5zIHN0ZXAgc2ltdWx0YW5lb3VzbHk7IGJsb2NrZWQgcm9hZHMgYm91bmNlIHRoZW0gYmFjayAmIGVuZCBtb3ZlbWVudC5cbiAgICAvLyAgICBBbGVydGVkIGh1bWFucyBwbGFjZSBhIHRyYXAgb24gdGhlIEZJUlNUIHJvYWQgdGhleSBzdWNjZXNzZnVsbHkgcGFzcyB0aHJvdWdoIHRoaXMgdHVybi5cbiAgICBmb3IgKGNvbnN0IGhyIG9mIGh1bWFuUnVubmVycykge1xuICAgICAgaWYgKGhyLnN0b3BwZWQgfHwgc3RlcElkeCArIDEgPj0gaHIuY2gucm91dGUubGVuZ3RoKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG5leHRSb29tID0gaHIuY2gucm91dGVbc3RlcElkeCArIDFdO1xuICAgICAgY29uc3Qga2V5ID0gcm9hZEtleShoci5jdXJyZW50Um9vbSwgbmV4dFJvb20pO1xuICAgICAgaWYgKHJvYWRibG9ja3NBZmZlY3RIdW1hbnMgJiYgc3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhrZXkpKSB7XG4gICAgICAgIGhyLnN0ZXBzLnB1c2goeyBmcm9tOiBoci5jdXJyZW50Um9vbSwgdG86IG5leHRSb29tLCBibG9ja2VkOiB0cnVlIH0pO1xuICAgICAgICBoci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGxldCBwbGFjZWRUcmFwT246IFJvYWRLZXkgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAoaHIuY2guYWxlcnRlZCAmJiAhaHIucGxhY2VkVHJhcFRoaXNUdXJuKSB7XG4gICAgICAgIGhyLnBsYWNlZFRyYXBUaGlzVHVybiA9IHRydWU7XG4gICAgICAgIGlmICghc3RhdGUudHJhcHMuaGFzKGtleSkpIHtcbiAgICAgICAgICBzdGF0ZS50cmFwcy5hZGQoa2V5KTtcbiAgICAgICAgICBwbGFjZWRUcmFwT24gPSBrZXk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGhyLnN0ZXBzLnB1c2goeyBmcm9tOiBoci5jdXJyZW50Um9vbSwgdG86IG5leHRSb29tLCBibG9ja2VkOiBmYWxzZSwgcGxhY2VkVHJhcE9uIH0pO1xuICAgICAgaHIuY3VycmVudFJvb20gPSBuZXh0Um9vbTtcbiAgICB9XG5cbiAgICAvLyAyLiBBbGllbnMgc3RlcCBzaW11bHRhbmVvdXNseSBvbiB0aGUgc2FtZSBob3AgKG9yZGVyZWQgYnkgYWxpZW5PcmRlciBmb3IgdGllcykuXG4gICAgLy8gICAgQWxpZW5zIGlnbm9yZSByb2FkYmxvY2tzIGluIGFsbCBtb2RlcyBhbmQgcGFzcyB0aHJvdWdoIGJsb2NrZWQgcm9hZHMgZnJlZWx5LlxuICAgIC8vICAgIEZpcnN0IGFsaWVuIHRvIGNyb3NzIGEgdHJhcHBlZCByb2FkIHRyaWdnZXJzIGl0LCBkaXNhcHBlYXJzLCBhbmQgY29uc3VtZXMgdGhlIHRyYXAuXG4gICAgZm9yIChjb25zdCBhciBvZiBhbGllblJ1bm5lcnMpIHtcbiAgICAgIGlmIChhci5lbGltaW5hdGVkIHx8IGFyLnN0b3BwZWQgfHwgc3RlcElkeCArIDEgPj0gYXIuY2gucm91dGUubGVuZ3RoKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG5leHRSb29tID0gYXIuY2gucm91dGVbc3RlcElkeCArIDFdO1xuICAgICAgY29uc3Qga2V5ID0gcm9hZEtleShhci5jdXJyZW50Um9vbSwgbmV4dFJvb20pO1xuICAgICAgaWYgKHJvYWRibG9ja3NBZmZlY3RBbGllbnMgJiYgc3RhdGUuYmxvY2tlZFJvYWRzLmhhcyhrZXkpKSB7XG4gICAgICAgIGFyLnN0ZXBzLnB1c2goeyBmcm9tOiBhci5jdXJyZW50Um9vbSwgdG86IG5leHRSb29tLCBibG9ja2VkOiB0cnVlIH0pO1xuICAgICAgICBhci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAoc3RhdGUudHJhcHMuaGFzKGtleSkpIHtcbiAgICAgICAgc3RhdGUudHJhcHMuZGVsZXRlKGtleSk7XG4gICAgICAgIGFyLnN0ZXBzLnB1c2goeyBmcm9tOiBhci5jdXJyZW50Um9vbSwgdG86IG5leHRSb29tLCB0cmlnZ2VyZWRUcmFwT246IGtleSB9KTtcbiAgICAgICAgYXIuZWxpbWluYXRlZCA9IHRydWU7XG4gICAgICAgIGVsaW1pbmF0ZWRJZHMuYWRkKGFyLmNoLmlkKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBhci5zdGVwcy5wdXNoKHsgZnJvbTogYXIuY3VycmVudFJvb20sIHRvOiBuZXh0Um9vbSB9KTtcbiAgICAgIGFyLmN1cnJlbnRSb29tID0gbmV4dFJvb207XG4gICAgfVxuICB9XG5cbiAgY29uc3QgaHVtYW5QbGFuczogSHVtYW5Nb3ZlUGxhbltdID0gaHVtYW5SdW5uZXJzLm1hcCgoaHIpID0+IHtcbiAgICBoci5jaC5yb29tID0gaHIuY3VycmVudFJvb207XG4gICAgcmV0dXJuIHtcbiAgICAgIGNoYXJJZDogaHIuY2guaWQsXG4gICAgICBzdGVwczogaHIuc3RlcHMsXG4gICAgICBmaW5hbFJvb206IGhyLmN1cnJlbnRSb29tLFxuICAgIH07XG4gIH0pO1xuXG4gIGNvbnN0IGFsaWVuUGxhbnM6IEFsaWVuTW92ZVBsYW5bXSA9IGFsaWVuUnVubmVycy5tYXAoKGFyKSA9PiB7XG4gICAgYXIuY2gucm9vbSA9IGFyLmN1cnJlbnRSb29tO1xuICAgIHJldHVybiB7XG4gICAgICBjaGFySWQ6IGFyLmNoLmlkLFxuICAgICAgYWxpZW5PcmRlcjogYXIuY2guYWxpZW5PcmRlcixcbiAgICAgIHN0ZXBzOiBhci5zdGVwcyxcbiAgICAgIGZpbmFsUm9vbTogYXIuY3VycmVudFJvb20sXG4gICAgICBlbGltaW5hdGVkOiBhci5lbGltaW5hdGVkLFxuICAgIH07XG4gIH0pO1xuXG4gIC8vIFJlbW92ZSBlbGltaW5hdGVkIGFsaWVuc1xuICBpZiAoZWxpbWluYXRlZElkcy5zaXplID4gMCkge1xuICAgIHN0YXRlLmNoYXJhY3RlcnMgPSBzdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gIWVsaW1pbmF0ZWRJZHMuaGFzKGMuaWQpKTtcbiAgfVxuXG4gIHJldHVybiB7IGh1bWFuUGxhbnMsIGFsaWVuUGxhbnMgfTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgUmVzdWx0IFBoYXNlOiBJbnZhc2lvbiwgQWxlcnQgcHJvcGFnYXRpb24sIEJpcnRoLCBhbmQgV2luL0xvc3MuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVJlc3VsdFBoYXNlKHN0YXRlOiBQdXp6bGVTdGF0ZSk6IFJlc3VsdE91dGNvbWUge1xuICBzdGF0ZS5waGFzZSA9ICdyZXN1bHQnO1xuXG4gIGNvbnN0IGludmFkZWRSb29tczogUm9vbUlkW10gPSBbXTtcbiAgY29uc3QgY29udmVydGVkQ2hhcklkczogc3RyaW5nW10gPSBbXTtcbiAgY29uc3QgbmV3bHlBbGVydGVkSWRzOiBzdHJpbmdbXSA9IFtdO1xuICBjb25zdCBiaXJ0aFJvb21zOiBSb29tSWRbXSA9IFtdO1xuICBjb25zdCBib3JuQ2hhcklkczogc3RyaW5nW10gPSBbXTtcblxuICBmb3IgKGNvbnN0IHJvb20gb2YgQUxMX1JPT01TKSB7XG4gICAgY29uc3Qgb2NjdXBhbnRzID0gc3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMucm9vbSA9PT0gcm9vbSk7XG4gICAgY29uc3QgYWxpZW5zID0gb2NjdXBhbnRzLmZpbHRlcigoYykgPT4gYy5raW5kID09PSAnYWxpZW4nKTtcbiAgICBjb25zdCBodW1hbnMgPSBvY2N1cGFudHMuZmlsdGVyKChjKSA9PiBjLmtpbmQgPT09ICdodW1hbicpO1xuXG4gICAgLy8gSW52YXNpb246IGFsaWVucyA+PSBodW1hbnMgKGJvdGggPiAwKVxuICAgIGlmIChhbGllbnMubGVuZ3RoID4gMCAmJiBodW1hbnMubGVuZ3RoID4gMCAmJiBhbGllbnMubGVuZ3RoID49IGh1bWFucy5sZW5ndGgpIHtcbiAgICAgIGludmFkZWRSb29tcy5wdXNoKHJvb20pO1xuICAgICAgZm9yIChjb25zdCBoIG9mIGh1bWFucykge1xuICAgICAgICBoLmtpbmQgPSAnYWxpZW4nO1xuICAgICAgICBoLmFsZXJ0ZWQgPSBmYWxzZTtcbiAgICAgICAgaC50YXJnZXRSb29tID0gbnVsbDtcbiAgICAgICAgaC5pbml0aWFsVGFyZ2V0Um9vbSA9IG51bGw7XG4gICAgICAgIGgucm91dGUgPSBbcm9vbV07XG4gICAgICAgIGguaW5pdGlhbFJvdXRlID0gW3Jvb21dO1xuICAgICAgICBjb252ZXJ0ZWRDaGFySWRzLnB1c2goaC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQmlydGg6IDAgYWxpZW5zIGFuZCBleGFjdGx5IDIgaHVtYW5zXG4gICAgaWYgKGFsaWVucy5sZW5ndGggPT09IDAgJiYgaHVtYW5zLmxlbmd0aCA9PT0gMikge1xuICAgICAgYmlydGhSb29tcy5wdXNoKHJvb20pO1xuICAgIH1cbiAgfVxuXG4gIC8vIEFsZXJ0IHByb3BhZ2F0aW9uOiBodW1hbnMgaW4gcm9vbXMgYWRqYWNlbnQgdG8gaW52YWRlZCByb29tcyBiZWNvbWUgcGVybWFuZW50bHkgYWxlcnRlZFxuICBpZiAoaW52YWRlZFJvb21zLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBhZGphY2VudFRvSW52YXNpb24gPSBuZXcgU2V0PFJvb21JZD4oKTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgaW52YWRlZFJvb21zKSB7XG4gICAgICBmb3IgKGNvbnN0IG5iIG9mIGdldE5laWdoYm9ycyhyKSkge1xuICAgICAgICBhZGphY2VudFRvSW52YXNpb24uYWRkKG5iKTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBjaCBvZiBzdGF0ZS5jaGFyYWN0ZXJzKSB7XG4gICAgICBpZiAoY2gua2luZCA9PT0gJ2h1bWFuJyAmJiBhZGphY2VudFRvSW52YXNpb24uaGFzKGNoLnJvb20pICYmICFjaC5hbGVydGVkKSB7XG4gICAgICAgIGNoLmFsZXJ0ZWQgPSB0cnVlO1xuICAgICAgICBuZXdseUFsZXJ0ZWRJZHMucHVzaChjaC5pZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gU3Bhd24gbmV3bHkgYm9ybiBodW1hbnMgKGFjdCBzdGFydGluZyBuZXh0IHR1cm4pXG4gIGZvciAoY29uc3Qgcm9vbSBvZiBiaXJ0aFJvb21zKSB7XG4gICAgY29uc3QgbmV3SHVtYW46IENoYXJhY3RlclN0YXRlID0ge1xuICAgICAgaWQ6IGBjXyR7c3RhdGUubmV4dENoYXJTZXErK31gLFxuICAgICAga2luZDogJ2h1bWFuJyxcbiAgICAgIHJvb20sXG4gICAgICBhbGVydGVkOiBmYWxzZSxcbiAgICAgIG5ld2x5Qm9ybjogdHJ1ZSxcbiAgICAgIHRhcmdldFJvb206IG51bGwsXG4gICAgICBpbml0aWFsVGFyZ2V0Um9vbTogbnVsbCxcbiAgICAgIHJvdXRlOiBbcm9vbV0sXG4gICAgICBpbml0aWFsUm91dGU6IFtyb29tXSxcbiAgICAgIGFsaWVuT3JkZXI6IDAsXG4gICAgICByZWRpcmVjdGVkVGhpc1R1cm46IGZhbHNlLFxuICAgIH07XG4gICAgc3RhdGUuY2hhcmFjdGVycy5wdXNoKG5ld0h1bWFuKTtcbiAgICBib3JuQ2hhcklkcy5wdXNoKG5ld0h1bWFuLmlkKTtcbiAgfVxuXG4gIGNvbnN0IGh1bWFuc1JlbWFpbmluZyA9IHN0YXRlLmNoYXJhY3RlcnMuZmlsdGVyKChjKSA9PiBjLmtpbmQgPT09ICdodW1hbicpLmxlbmd0aDtcbiAgY29uc3QgYWxpZW5zUmVtYWluaW5nID0gc3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ2FsaWVuJykubGVuZ3RoO1xuXG4gIGxldCBvdXRjb21lOiAnbm9uZScgfCAndmljdG9yeScgfCAnZGVmZWF0JyA9ICdub25lJztcbiAgaWYgKHN0YXRlLm1vZGUgPT09ICdzdXJ2aXZhbCcpIHtcbiAgICBpZiAoaHVtYW5zUmVtYWluaW5nID09PSAwKSB7XG4gICAgICBvdXRjb21lID0gJ2RlZmVhdCc7XG4gICAgfSBlbHNlIGlmIChhbGllbnNSZW1haW5pbmcgPT09IDApIHtcbiAgICAgIG91dGNvbWUgPSAndmljdG9yeSc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS50dXJuID49IHN0YXRlLm1heFR1cm5zKSB7XG4gICAgICBvdXRjb21lID0gaHVtYW5zUmVtYWluaW5nID4gYWxpZW5zUmVtYWluaW5nID8gJ3ZpY3RvcnknIDogJ2RlZmVhdCc7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGlmIChodW1hbnNSZW1haW5pbmcgPT09IDApIHtcbiAgICAgIG91dGNvbWUgPSAndmljdG9yeSc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS50dXJuID49IHN0YXRlLm1heFR1cm5zKSB7XG4gICAgICBvdXRjb21lID0gJ2RlZmVhdCc7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBpbnZhZGVkUm9vbXMsXG4gICAgY29udmVydGVkQ2hhcklkcyxcbiAgICBuZXdseUFsZXJ0ZWRJZHMsXG4gICAgYmlydGhSb29tcyxcbiAgICBib3JuQ2hhcklkcyxcbiAgICBodW1hbnNSZW1haW5pbmcsXG4gICAgYWxpZW5zUmVtYWluaW5nLFxuICAgIG91dGNvbWUsXG4gIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHVybjFTb2x1dGlvbiB7XG4gIGJsb2NrZWRSb2FkczogUm9hZEtleVtdO1xuICBhbGllblRhcmdldDogUm9vbUlkIHwgbnVsbDtcbiAgb3BzVXNlZDogbnVtYmVyO1xufVxuXG5jb25zdCBBTExfUk9BRF9LRVlTOiBSb2FkS2V5W10gPSBBTExfUk9BRFMubWFwKChbYSwgYl0pID0+IHJvYWRLZXkoYSwgYikpO1xuY29uc3QgUk9BRF9JTkRFWF9CWV9LRVkgPSBuZXcgTWFwPFJvYWRLZXksIG51bWJlcj4oXG4gIEFMTF9ST0FEX0tFWVMubWFwKChrZXksIGlkeCkgPT4gW2tleSwgaWR4XSksXG4pO1xuXG5mdW5jdGlvbiBjb2xsZWN0Qml0TWFza3MoYml0czogbnVtYmVyW10sIHNpemU6IG51bWJlcik6IG51bWJlcltdIHtcbiAgY29uc3QgbWFza3M6IG51bWJlcltdID0gW107XG4gIGZ1bmN0aW9uIGRmcyhzdGFydElkeDogbnVtYmVyLCByZW1haW5pbmc6IG51bWJlciwgbWFzazogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHJlbWFpbmluZyA9PT0gMCkge1xuICAgICAgbWFza3MucHVzaChtYXNrKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgbGltaXQgPSBiaXRzLmxlbmd0aCAtIHJlbWFpbmluZztcbiAgICBmb3IgKGxldCBpID0gc3RhcnRJZHg7IGkgPD0gbGltaXQ7IGkrKykge1xuICAgICAgZGZzKGkgKyAxLCByZW1haW5pbmcgLSAxLCBtYXNrIHwgYml0c1tpXSk7XG4gICAgfVxuICB9XG4gIGlmIChzaXplIDw9IGJpdHMubGVuZ3RoKSB7XG4gICAgZGZzKDAsIHNpemUsIDApO1xuICB9XG4gIHJldHVybiBtYXNrcztcbn1cblxuZnVuY3Rpb24gbWFza1RvUm9hZEtleXMobWFzazogbnVtYmVyKTogUm9hZEtleVtdIHtcbiAgY29uc3Qga2V5czogUm9hZEtleVtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgQUxMX1JPQURfS0VZUy5sZW5ndGg7IGkrKykge1xuICAgIGlmICgobWFzayAmICgxIDw8IGkpKSAhPT0gMCkge1xuICAgICAga2V5cy5wdXNoKEFMTF9ST0FEX0tFWVNbaV0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4ga2V5cztcbn1cblxuLyoqXG4gKiBDaGVja3Mgd2hldGhlciBhIGNsZWFuIFR1cm4gMSBzdGF0ZSBoYXMgYSB2YWxpZCBzZXF1ZW5jZSBvZiA8PSBtYXhPcHMgb3BlcmF0aW9uc1xuICogKHJvYWRibG9ja3MgYW5kL29yIHJlZGlyZWN0aW5nIHRoZSBzaW5nbGUgYWxpZW4pIHRoYXQgYWNoaWV2ZXMgQk9USDpcbiAqIDEpIE5vIHJvb20gYnJlZWRzIChubyByb29tIHdpdGhvdXQgYW4gYWxpZW4gaGFzIGV4YWN0bHkgMiBodW1hbnMpLlxuICogMikgQXQgbGVhc3Qgb25lIGludmFzaW9uIG9jY3VycyAodGhlIGFsaWVuJ3MgZGVzdGluYXRpb24gcm9vbSBoYXMgPj0gMSBodW1hbiBhbmQgYWxpZW5zID49IGh1bWFucykuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmaW5kVHVybjFTb2x1dGlvbihzdGF0ZTogUHV6emxlU3RhdGUsIG1heE9wcyA9IDMpOiBUdXJuMVNvbHV0aW9uIHwgbnVsbCB7XG4gIGNvbnN0IGJ1ZGdldCA9IE1hdGgubWluKG1heE9wcywgc3RhdGUubWF4T3BlcmF0aW9ucyAtIHN0YXRlLm9wZXJhdGlvbnNVc2VkKTtcbiAgaWYgKGJ1ZGdldCA8IDApIHJldHVybiBudWxsO1xuXG4gIGNvbnN0IGh1bWFucyA9IHN0YXRlLmNoYXJhY3RlcnMuZmlsdGVyKChjKSA9PiBjLmtpbmQgPT09ICdodW1hbicpO1xuICBjb25zdCBhbGllbnMgPSBzdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gYy5raW5kID09PSAnYWxpZW4nKTtcbiAgaWYgKFxuICAgIGFsaWVucy5sZW5ndGggIT09IDEgfHxcbiAgICBzdGF0ZS50cmFwcy5zaXplID4gMCB8fFxuICAgIHN0YXRlLmJsb2NrZWRSb2Fkcy5zaXplID4gMCB8fFxuICAgIGh1bWFucy5zb21lKChoKSA9PiBoLmFsZXJ0ZWQpXG4gICkge1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgY29uc3QgYWxpZW4gPSBhbGllbnNbMF07XG4gIGNvbnN0IGluaXRpYWxBbGllblRhcmdldCA9IGFsaWVuLnRhcmdldFJvb20gPz8gYWxpZW4uaW5pdGlhbFRhcmdldFJvb20gPz8gYWxpZW4ucm9vbTtcbiAgaWYgKGluaXRpYWxBbGllblRhcmdldCA9PT0gYWxpZW4ucm9vbSAmJiBidWRnZXQgPT09IDApIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIGxldCBhY3RpdmVNYXNrID0gMDtcbiAgY29uc3QgY29tcGlsZWRIdW1hbnMgPSBodW1hbnMubWFwKChoKSA9PiB7XG4gICAgY29uc3Qgcm91dGUgPSBoLnJvdXRlLmxlbmd0aCA+IDAgPyBoLnJvdXRlIDogW2gucm9vbV07XG4gICAgY29uc3QgZWRnZUJpdHM6IG51bWJlcltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByb3V0ZS5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGlkeCA9IFJPQURfSU5ERVhfQllfS0VZLmdldChyb2FkS2V5KHJvdXRlW2ldLCByb3V0ZVtpICsgMV0pKTtcbiAgICAgIGlmIChpZHggIT09IHVuZGVmaW5lZCkge1xuICAgICAgICBjb25zdCBiaXQgPSAxIDw8IGlkeDtcbiAgICAgICAgZWRnZUJpdHMucHVzaChiaXQpO1xuICAgICAgICBhY3RpdmVNYXNrIHw9IGJpdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVkZ2VCaXRzLnB1c2goMCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB7IHJvdXRlLCBlZGdlQml0cyB9O1xuICB9KTtcblxuICBjb25zdCBhY3RpdmVCaXRzOiBudW1iZXJbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IEFMTF9ST0FEX0tFWVMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoKGFjdGl2ZU1hc2sgJiAoMSA8PCBpKSkgIT09IDApIHtcbiAgICAgIGFjdGl2ZUJpdHMucHVzaCgxIDw8IGkpO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNvdW50cyA9IG5ldyBJbnQzMkFycmF5KDEwKTtcbiAgY29uc3QgZXZhbENhY2hlID0gbmV3IE1hcDxudW1iZXIsIHsgbm9SZWRpcmVjdFdvcmtzOiBib29sZWFuOyByZWRpcmVjdFRhcmdldDogUm9vbUlkIHwgbnVsbCB9PigpO1xuXG4gIGNvbnN0IGV2YWx1YXRlTWFzayA9IChtYXNrOiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBjYWNoZWQgPSBldmFsQ2FjaGUuZ2V0KG1hc2spO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG5cbiAgICBjb3VudHMuZmlsbCgwKTtcbiAgICBmb3IgKGxldCBoSWR4ID0gMDsgaElkeCA8IGNvbXBpbGVkSHVtYW5zLmxlbmd0aDsgaElkeCsrKSB7XG4gICAgICBjb25zdCB7IHJvdXRlLCBlZGdlQml0cyB9ID0gY29tcGlsZWRIdW1hbnNbaElkeF07XG4gICAgICBsZXQgZmluYWxSb29tID0gcm91dGVbcm91dGUubGVuZ3RoIC0gMV07XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGVkZ2VCaXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICgobWFzayAmIGVkZ2VCaXRzW2ldKSAhPT0gMCkge1xuICAgICAgICAgIGZpbmFsUm9vbSA9IHJvdXRlW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb3VudHNbZmluYWxSb29tXSsrO1xuICAgIH1cblxuICAgIGxldCBoYXNCcmVlZGluZyA9IGZhbHNlO1xuICAgIGZvciAobGV0IHIgPSAxOyByIDw9IDk7IHIrKykge1xuICAgICAgaWYgKGNvdW50c1tyXSA9PT0gMikge1xuICAgICAgICBoYXNCcmVlZGluZyA9IHRydWU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGxldCByZXM6IHsgbm9SZWRpcmVjdFdvcmtzOiBib29sZWFuOyByZWRpcmVjdFRhcmdldDogUm9vbUlkIHwgbnVsbCB9O1xuICAgIGlmIChoYXNCcmVlZGluZykge1xuICAgICAgcmVzID0geyBub1JlZGlyZWN0V29ya3M6IGZhbHNlLCByZWRpcmVjdFRhcmdldDogbnVsbCB9O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBub1JlZGlyZWN0V29ya3MgPVxuICAgICAgICBpbml0aWFsQWxpZW5UYXJnZXQgIT09IGFsaWVuLnJvb20gJiYgY291bnRzW2luaXRpYWxBbGllblRhcmdldF0gPT09IDE7XG4gICAgICBsZXQgcmVkaXJlY3RUYXJnZXQ6IFJvb21JZCB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChjb25zdCByIG9mIEFMTF9ST09NUykge1xuICAgICAgICBpZiAociAhPT0gYWxpZW4ucm9vbSAmJiByICE9PSBpbml0aWFsQWxpZW5UYXJnZXQgJiYgY291bnRzW3JdID09PSAxKSB7XG4gICAgICAgICAgcmVkaXJlY3RUYXJnZXQgPSByO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXMgPSB7IG5vUmVkaXJlY3RXb3JrcywgcmVkaXJlY3RUYXJnZXQgfTtcbiAgICB9XG5cbiAgICBldmFsQ2FjaGUuc2V0KG1hc2ssIHJlcyk7XG4gICAgcmV0dXJuIHJlcztcbiAgfTtcblxuICBjb25zdCBtYXNrc0J5U2l6ZTogbnVtYmVyW11bXSA9IFtdO1xuICBmb3IgKGxldCB0b3RhbE9wcyA9IDA7IHRvdGFsT3BzIDw9IGJ1ZGdldDsgdG90YWxPcHMrKykge1xuICAgIC8vIDEuIENoZWNrIDEgYWxpZW4gcmVkaXJlY3QgKyAodG90YWxPcHMgLSAxKSByb2FkYmxvY2tzXG4gICAgaWYgKHRvdGFsT3BzID49IDEpIHtcbiAgICAgIGNvbnN0IHByZXZNYXNrcyA9IG1hc2tzQnlTaXplW3RvdGFsT3BzIC0gMV0gPz8gW107XG4gICAgICBmb3IgKGNvbnN0IG1hc2sgb2YgcHJldk1hc2tzKSB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGV2YWx1YXRlTWFzayhtYXNrKTtcbiAgICAgICAgaWYgKHJlcy5yZWRpcmVjdFRhcmdldCAhPT0gbnVsbCkge1xuICAgICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBibG9ja2VkUm9hZHM6IG1hc2tUb1JvYWRLZXlzKG1hc2spLFxuICAgICAgICAgICAgYWxpZW5UYXJnZXQ6IHJlcy5yZWRpcmVjdFRhcmdldCxcbiAgICAgICAgICAgIG9wc1VzZWQ6IHRvdGFsT3BzLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayAwIGFsaWVuIHJlZGlyZWN0cyArIHRvdGFsT3BzIHJvYWRibG9ja3NcbiAgICBjb25zdCBtYXNrcyA9IGNvbGxlY3RCaXRNYXNrcyhhY3RpdmVCaXRzLCB0b3RhbE9wcyk7XG4gICAgbWFza3NCeVNpemVbdG90YWxPcHNdID0gbWFza3M7XG4gICAgZm9yIChjb25zdCBtYXNrIG9mIG1hc2tzKSB7XG4gICAgICBjb25zdCByZXMgPSBldmFsdWF0ZU1hc2sobWFzayk7XG4gICAgICBpZiAocmVzLm5vUmVkaXJlY3RXb3Jrcykge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGJsb2NrZWRSb2FkczogbWFza1RvUm9hZEtleXMobWFzayksXG4gICAgICAgICAgYWxpZW5UYXJnZXQ6IG51bGwsXG4gICAgICAgICAgb3BzVXNlZDogdG90YWxPcHMsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIG51bGw7XG59XG5cbiIsICJpbXBvcnQgeyBDaGFyYWN0ZXJTdGF0ZSwgUHV6emxlU3RhdGUsIFJvYWRLZXksIFJvb21JZCwgVHV0b3JpYWxSdW50aW1lTWV0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUF9DT1VOVCA9IDU7XG5cbmZ1bmN0aW9uIG1ha2VDaGFyKFxuICBpZDogc3RyaW5nLFxuICBraW5kOiAnaHVtYW4nIHwgJ2FsaWVuJyxcbiAgcm9vbTogUm9vbUlkLFxuICByb3V0ZTogUm9vbUlkW10sXG4gIG9wdHM6IHsgYWxlcnRlZD86IGJvb2xlYW47IGFsaWVuT3JkZXI/OiBudW1iZXIgfSA9IHt9LFxuKTogQ2hhcmFjdGVyU3RhdGUge1xuICBjb25zdCB0YXJnZXRSb29tID0gcm91dGUubGVuZ3RoID4gMSA/IHJvdXRlW3JvdXRlLmxlbmd0aCAtIDFdIDogbnVsbDtcbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICBraW5kLFxuICAgIHJvb20sXG4gICAgYWxlcnRlZDogb3B0cy5hbGVydGVkID8/IGZhbHNlLFxuICAgIG5ld2x5Qm9ybjogZmFsc2UsXG4gICAgdGFyZ2V0Um9vbSxcbiAgICBpbml0aWFsVGFyZ2V0Um9vbTogdGFyZ2V0Um9vbSxcbiAgICByb3V0ZTogWy4uLnJvdXRlXSxcbiAgICBpbml0aWFsUm91dGU6IFsuLi5yb3V0ZV0sXG4gICAgYWxpZW5PcmRlcjoga2luZCA9PT0gJ2FsaWVuJyA/IChvcHRzLmFsaWVuT3JkZXIgPz8gMSkgOiAwLFxuICAgIHJlZGlyZWN0ZWRUaGlzVHVybjogZmFsc2UsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVUdXRvcmlhbFN0ZXBTdGF0ZShzdGVwSW5kZXg6IG51bWJlcik6IFB1enpsZVN0YXRlIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFRVVE9SSUFMX1NURVBfQ09VTlQgLSAxLCBzdGVwSW5kZXgpKTtcblxuICBsZXQgYWN0aXZlUm9vbXM6IFJvb21JZFtdID0gWzEsIDIsIDNdO1xuICBsZXQgbWF4VHVybnMgPSAxO1xuICBsZXQgbWF4T3BlcmF0aW9ucyA9IDE7XG4gIGxldCBjaGFyYWN0ZXJzOiBDaGFyYWN0ZXJTdGF0ZVtdID0gW107XG4gIGxldCB0dXRvcmlhbDogVHV0b3JpYWxSdW50aW1lTWV0YTtcblxuICBpZiAoY2xhbXBlZCA9PT0gMCkge1xuICAgIC8vIFN0ZXAgMTogSW52YXNpb24gKGFsaWVucyA+PSBodW1hbnMgaW4gc2FtZSByb29tIC0+IGh1bWFucyBiZWNvbWUgYWxpZW5zKVxuICAgIGFjdGl2ZVJvb21zID0gWzEsIDIsIDNdO1xuICAgIG1heFR1cm5zID0gMTtcbiAgICBtYXhPcGVyYXRpb25zID0gMDtcbiAgICBjaGFyYWN0ZXJzID0gW1xuICAgICAgbWFrZUNoYXIoJ3QxX2FsaWVuJywgJ2FsaWVuJywgMSwgWzEsIDJdLCB7IGFsaWVuT3JkZXI6IDEgfSksXG4gICAgICBtYWtlQ2hhcigndDFfaHVtYW4nLCAnaHVtYW4nLCAzLCBbMywgMl0pLFxuICAgIF07XG4gICAgdHV0b3JpYWwgPSB7XG4gICAgICBzdGVwSW5kZXg6IDAsXG4gICAgICB0b3RhbFN0ZXBzOiBUVVRPUklBTF9TVEVQX0NPVU5ULFxuICAgICAgdGl0bGU6ICdcdTMwRUJcdTMwRkNcdTMwRUJcdTI0NjAgXHU0RkI1XHU3NTY1JyxcbiAgICAgIGluc3RydWN0aW9uOlxuICAgICAgICAnXHU1NDBDXHUzMDU4XHU5MEU4XHU1QzRCXHUzMDY3XHUzMDBDXHU1Qjg3XHU1Qjk5XHU0RUJBIFx1MjI2NyBcdTRFQkFcdTk1OTNcdTMwMERcdTMwNkJcdTMwNkFcdTMwOEJcdTMwNjhcdTMwMDFcdTRFQkFcdTk1OTNcdTMwNkZcdTRGQjVcdTc1NjVcdTMwNTVcdTMwOENcdTMwNjZcdTVCODdcdTVCOTlcdTRFQkFcdTMwNkJcdTU5MDlcdTMwOEZcdTMwOEFcdTMwN0VcdTMwNTlcdTMwMDJcdTMwMENcdTc5RkJcdTUyRDVcdTk1OEJcdTU5Q0JcdTMwMERcdTMwOTJcdTYyQkNcdTMwNTdcdTMwNjZcdTg5OEJcdTMwNjZcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnLFxuICAgICAgYWxsb3dSb2FkQmxvY2s6IGZhbHNlLFxuICAgICAgYWxsb3dBbGllbkRyYWc6IGZhbHNlLFxuICAgICAgY2FuU3RhcnRNb3ZlOiB0cnVlLFxuICAgICAgc3RlcENvbXBsZXRlZDogZmFsc2UsXG4gICAgICBhbGxDb21wbGV0ZWQ6IGZhbHNlLFxuICAgIH07XG4gIH0gZWxzZSBpZiAoY2xhbXBlZCA9PT0gMSkge1xuICAgIC8vIFN0ZXAgMjogQWxlcnQgbW9kZSAmIE1pbmVzICgyIHR1cm5zKVxuICAgIC8vIFR1cm4gMTogQWxpZW4oMS0+MikgKyBIdW1hbkEoMy0+MikgaW52YWRlIGluIDI7IEh1bWFuQigyLT4zKSBiZWNvbWVzIGFsZXJ0ZWQgaW4gMy5cbiAgICAvLyBUdXJuIDI6IEFsZXJ0ZWQgSHVtYW5CKDMtPjIpIGxheXMgbWluZSBvbiAyLTM7IEFsaWVuMSgyLT4zKSBzdGVwcyBvbiBtaW5lIGFuZCB2YW5pc2hlcyFcbiAgICBhY3RpdmVSb29tcyA9IFsxLCAyLCAzXTtcbiAgICBtYXhUdXJucyA9IDI7XG4gICAgbWF4T3BlcmF0aW9ucyA9IDA7XG4gICAgY2hhcmFjdGVycyA9IFtcbiAgICAgIG1ha2VDaGFyKCd0Ml9hbGllbicsICdhbGllbicsIDEsIFsxLCAyXSwgeyBhbGllbk9yZGVyOiAxIH0pLFxuICAgICAgbWFrZUNoYXIoJ3QyX2h1bWFuX2EnLCAnaHVtYW4nLCAzLCBbMywgMl0pLFxuICAgICAgbWFrZUNoYXIoJ3QyX2h1bWFuX2InLCAnaHVtYW4nLCAyLCBbMiwgM10pLFxuICAgIF07XG4gICAgdHV0b3JpYWwgPSB7XG4gICAgICBzdGVwSW5kZXg6IDEsXG4gICAgICB0b3RhbFN0ZXBzOiBUVVRPUklBTF9TVEVQX0NPVU5ULFxuICAgICAgdGl0bGU6ICdcdTMwRUJcdTMwRkNcdTMwRUJcdTI0NjEgXHU4QjY2XHU2MjEyXHUzMEUyXHUzMEZDXHUzMEM5XHUzMDY4XHU1NzMwXHU5NkY3JyxcbiAgICAgIGluc3RydWN0aW9uOlxuICAgICAgICAnXHU0RkI1XHU3NTY1XHUzMDU1XHUzMDhDXHUzMDVGXHU5MEU4XHU1QzRCXHUzMDZFXHU5NkEzXHUzMDZCXHUzMDQ0XHUzMDhCXHU0RUJBXHU5NTkzXHUzMDZGXHUzMDBDXHU4QjY2XHU2MjEyXHUzMEUyXHUzMEZDXHUzMEM5XHVGRjA4XHVGRjAxXHVGRjA5XHUzMDBEXHUzMDZCXHUzMDZBXHUzMDhBXHUzMDdFXHUzMDU5XHUzMDAyXHUzMDdFXHUzMDVBXHUzMDZGXHUzMDBDXHU3OUZCXHU1MkQ1XHU5NThCXHU1OUNCXHUzMDBEXHUzMDY3XHU0RkI1XHU3NTY1XHUzMDkyXHU4RDc3XHUzMDUzXHUzMDU3XHUzMDY2XHUzMDdGXHUzMDg4XHUzMDQ2XHVGRjAxJyxcbiAgICAgIGFsbG93Um9hZEJsb2NrOiBmYWxzZSxcbiAgICAgIGFsbG93QWxpZW5EcmFnOiBmYWxzZSxcbiAgICAgIGNhblN0YXJ0TW92ZTogdHJ1ZSxcbiAgICAgIHN0ZXBDb21wbGV0ZWQ6IGZhbHNlLFxuICAgICAgYWxsQ29tcGxldGVkOiBmYWxzZSxcbiAgICB9O1xuICB9IGVsc2UgaWYgKGNsYW1wZWQgPT09IDIpIHtcbiAgICAvLyBTdGVwIDM6IEJyZWVkaW5nICgyIGh1bWFucyBpbiBhIHJvb20gd2l0aCAwIGFsaWVucyAtPiBuZXcgaHVtYW4gYm9ybilcbiAgICBhY3RpdmVSb29tcyA9IFsxLCAyLCAzXTtcbiAgICBtYXhUdXJucyA9IDE7XG4gICAgbWF4T3BlcmF0aW9ucyA9IDA7XG4gICAgY2hhcmFjdGVycyA9IFtcbiAgICAgIG1ha2VDaGFyKCd0M19odW1hbl9hJywgJ2h1bWFuJywgMSwgWzEsIDJdKSxcbiAgICAgIG1ha2VDaGFyKCd0M19odW1hbl9iJywgJ2h1bWFuJywgMywgWzMsIDJdKSxcbiAgICBdO1xuICAgIHR1dG9yaWFsID0ge1xuICAgICAgc3RlcEluZGV4OiAyLFxuICAgICAgdG90YWxTdGVwczogVFVUT1JJQUxfU1RFUF9DT1VOVCxcbiAgICAgIHRpdGxlOiAnXHUzMEVCXHUzMEZDXHUzMEVCXHUyNDYyIFx1N0U0MVx1NkI5NicsXG4gICAgICBpbnN0cnVjdGlvbjpcbiAgICAgICAgJ1x1NUI4N1x1NUI5OVx1NEVCQVx1MzA0Q1x1MzA0NFx1MzA2QVx1MzA0NFx1OTBFOFx1NUM0Qlx1MzA2Qlx1NEVCQVx1OTU5M1x1MzA0QzJcdTRFQkFcdTMwNURcdTMwOERcdTMwNDZcdTMwNjhcdTMwMDFcdTdFNDFcdTZCOTZcdTMwNTdcdTMwNjZcdTRFQkFcdTk1OTNcdTMwNEMxXHU0RUJBXHU1ODk3XHUzMDQ4XHUzMDdFXHUzMDU5XHUzMDAyXHUzMDBDXHU3OUZCXHU1MkQ1XHU5NThCXHU1OUNCXHUzMDBEXHUzMDkyXHU2MkJDXHUzMDU3XHUzMDY2XHUzMDdGXHUzMDg4XHUzMDQ2XHVGRjAxJyxcbiAgICAgIGFsbG93Um9hZEJsb2NrOiBmYWxzZSxcbiAgICAgIGFsbG93QWxpZW5EcmFnOiBmYWxzZSxcbiAgICAgIGNhblN0YXJ0TW92ZTogdHJ1ZSxcbiAgICAgIHN0ZXBDb21wbGV0ZWQ6IGZhbHNlLFxuICAgICAgYWxsQ29tcGxldGVkOiBmYWxzZSxcbiAgICB9O1xuICB9IGVsc2UgaWYgKGNsYW1wZWQgPT09IDMpIHtcbiAgICAvLyBTdGVwIDQ6IFJvYWRibG9ja3MgKG1pbmltYWwgMiByb29tcyBbMSwgMl0sIDEgcm9hZCBcIjEtMlwiKVxuICAgIC8vIEh1bWFuKDEtPjIpIHN0b3BzIGluIDE7IEFsaWVuKDItPjEpIHBhc3NlcyB0aHJvdWdoIGJsb2NrZWQgcm9hZCBpbnRvIDEhXG4gICAgYWN0aXZlUm9vbXMgPSBbMSwgMl07XG4gICAgbWF4VHVybnMgPSAxO1xuICAgIG1heE9wZXJhdGlvbnMgPSAxO1xuICAgIGNoYXJhY3RlcnMgPSBbXG4gICAgICBtYWtlQ2hhcigndDRfaHVtYW4nLCAnaHVtYW4nLCAxLCBbMSwgMl0pLFxuICAgICAgbWFrZUNoYXIoJ3Q0X2FsaWVuJywgJ2FsaWVuJywgMiwgWzIsIDFdLCB7IGFsaWVuT3JkZXI6IDEgfSksXG4gICAgXTtcbiAgICB0dXRvcmlhbCA9IHtcbiAgICAgIHN0ZXBJbmRleDogMyxcbiAgICAgIHRvdGFsU3RlcHM6IFRVVE9SSUFMX1NURVBfQ09VTlQsXG4gICAgICB0aXRsZTogJ1x1MzBFQlx1MzBGQ1x1MzBFQlx1MjQ2MyBcdTkwNTNcdTMwNkVcdTVDMDFcdTkzOTYnLFxuICAgICAgaW5zdHJ1Y3Rpb246XG4gICAgICAgICdcdTkwNTNcdTMwOTJcdTMwQUZcdTMwRUFcdTMwQzNcdTMwQUZcdTMwNTlcdTMwOEJcdTMwNjhcdTVDMDFcdTkzOTZcdTMwNjdcdTMwNERcdTMwN0VcdTMwNTlcdTMwMDJcdTRFQkFcdTk1OTNcdTMwNkZcdTkwMUFcdTMwOENcdTMwNUFcdTc2RjRcdTUyNERcdTMwNkVcdTkwRThcdTVDNEJcdTMwNkJcdTc1NTlcdTMwN0VcdTMwOEFcdTMwMDFcdTVCODdcdTVCOTlcdTRFQkFcdTMwNkZcdTkwMUFcdTMwOENcdTMwN0VcdTMwNTlcdUZGMDFcdTUxNDlcdTMwNjNcdTMwNjZcdTMwNDRcdTMwOEJcdTkwNTNcdTMwOTJcdTMwQUZcdTMwRUFcdTMwQzNcdTMwQUZcdTMwNTdcdTMwODhcdTMwNDZcdUZGMDEnLFxuICAgICAgaGlnaGxpZ2h0Um9hZDogJzEtMicsXG4gICAgICBhbGxvd1JvYWRCbG9jazogdHJ1ZSxcbiAgICAgIGFsbG93QWxpZW5EcmFnOiBmYWxzZSxcbiAgICAgIGNhblN0YXJ0TW92ZTogZmFsc2UsXG4gICAgICBzdGVwQ29tcGxldGVkOiBmYWxzZSxcbiAgICAgIGFsbENvbXBsZXRlZDogZmFsc2UsXG4gICAgfTtcbiAgfSBlbHNlIHtcbiAgICAvLyBTdGVwIDU6IEFsaWVuIERyYWcgQ29udHJvbCBpbiBJbnZhc2lvbiBTdHJhdGVneVxuICAgIC8vIEFsaWVuKDEtPjIpLCBIdW1hbigyLT4zKSAtPiBQbGF5ZXIgZHJhZ3MgQWxpZW4gdG8gUm9vbSAzIVxuICAgIGFjdGl2ZVJvb21zID0gWzEsIDIsIDNdO1xuICAgIG1heFR1cm5zID0gMTtcbiAgICBtYXhPcGVyYXRpb25zID0gMTtcbiAgICBjaGFyYWN0ZXJzID0gW1xuICAgICAgbWFrZUNoYXIoJ3Q1X2FsaWVuJywgJ2FsaWVuJywgMSwgWzEsIDJdLCB7IGFsaWVuT3JkZXI6IDEgfSksXG4gICAgICBtYWtlQ2hhcigndDVfaHVtYW4nLCAnaHVtYW4nLCAyLCBbMiwgM10pLFxuICAgIF07XG4gICAgdHV0b3JpYWwgPSB7XG4gICAgICBzdGVwSW5kZXg6IDQsXG4gICAgICB0b3RhbFN0ZXBzOiBUVVRPUklBTF9TVEVQX0NPVU5ULFxuICAgICAgdGl0bGU6ICdcdTMwRUJcdTMwRkNcdTMwRUJcdTI0NjQgXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDZFXHU2NENEXHU0RjVDJyxcbiAgICAgIGluc3RydWN0aW9uOlxuICAgICAgICAnXHU0RkI1XHU3NTY1XHU2MjI2XHU3NTY1XHUzMDY3XHUzMDZGXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDkyXHUzMEM5XHUzMEU5XHUzMEMzXHUzMEIwXHUzMDU3XHUzMDY2XHU4ODRDXHUzMDREXHU1MTQ4XHUzMDkyXHU1OTA5XHUzMDQ4XHUzMDg5XHUzMDhDXHUzMDdFXHUzMDU5XHUzMDAyXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDkyXHUzMDBDXHU5MEU4XHU1QzRCM1x1MzAwRFx1MzA3OFx1MzBDOVx1MzBFOVx1MzBDM1x1MzBCMFx1MzA1N1x1MzA4OFx1MzA0Nlx1RkYwMScsXG4gICAgICBoaWdobGlnaHRSb29tOiAzLFxuICAgICAgYWxsb3dSb2FkQmxvY2s6IGZhbHNlLFxuICAgICAgYWxsb3dBbGllbkRyYWc6IHRydWUsXG4gICAgICBjYW5TdGFydE1vdmU6IGZhbHNlLFxuICAgICAgc3RlcENvbXBsZXRlZDogZmFsc2UsXG4gICAgICBhbGxDb21wbGV0ZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG1vZGU6ICd0dXRvcmlhbCcsXG4gICAgdHVybjogMSxcbiAgICBtYXhUdXJucyxcbiAgICBwaGFzZTogJ3RoaW5raW5nJyxcbiAgICBzY3JlZW46ICdwbGF5aW5nJyxcbiAgICBvdXRjb21lOiAnbm9uZScsXG4gICAgb3BlcmF0aW9uc1VzZWQ6IDAsXG4gICAgbWF4T3BlcmF0aW9ucyxcbiAgICBjaGFyYWN0ZXJzLFxuICAgIGJsb2NrZWRSb2FkczogbmV3IFNldDxSb2FkS2V5PigpLFxuICAgIHRyYXBzOiBuZXcgU2V0PFJvYWRLZXk+KCksXG4gICAgbmV4dENoYXJTZXE6IDEwMCxcbiAgICBhY3RpdmVSb29tcyxcbiAgICB0dXRvcmlhbCxcbiAgfTtcbn1cblxuLyoqXG4gKiBVcGRhdGVzIHR1dG9yaWFsIGd1aWRhbmNlIGFuZCBtb3ZlIHJlYWRpbmVzcyBiYXNlZCBvbiBwbGF5ZXIgYWN0aW9ucyBkdXJpbmcgdGhlIHRoaW5raW5nIHBoYXNlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaFR1dG9yaWFsTWV0YShzdGF0ZTogUHV6emxlU3RhdGUpOiB2b2lkIHtcbiAgY29uc3QgdHV0ID0gc3RhdGUudHV0b3JpYWw7XG4gIGlmIChzdGF0ZS5tb2RlICE9PSAndHV0b3JpYWwnIHx8ICF0dXQgfHwgdHV0LnN0ZXBDb21wbGV0ZWQpIHJldHVybjtcblxuICBpZiAodHV0LnN0ZXBJbmRleCA9PT0gMykge1xuICAgIGNvbnN0IGJsb2NrZWQgPSBzdGF0ZS5ibG9ja2VkUm9hZHMuaGFzKCcxLTInKTtcbiAgICB0dXQuY2FuU3RhcnRNb3ZlID0gYmxvY2tlZDtcbiAgICB0dXQuaGlnaGxpZ2h0Um9hZCA9IGJsb2NrZWQgPyB1bmRlZmluZWQgOiAnMS0yJztcbiAgICB0dXQuaW5zdHJ1Y3Rpb24gPSBibG9ja2VkXG4gICAgICA/ICdcdTVDMDFcdTkzOTZcdTVCOENcdTRFODZcdUZGMDFcdTRFQkFcdTk1OTNcdTMwNkZcdTkwRThcdTVDNEIxXHUzMDZCXHU3NTU5XHUzMDdFXHUzMDhBXHUzMDAxXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDZGXHU1QzAxXHU5Mzk2XHUzMDkyXHU5MDFBXHU5MDRFXHUzMDU3XHUzMDdFXHUzMDU5XHUzMDAyXHUzMDBDXHU3OUZCXHU1MkQ1XHU5NThCXHU1OUNCXHUzMDBEXHUzMDkyXHU2MkJDXHUzMDU3XHUzMDY2XHU3OEJBXHU4QThEXHUzMDU3XHUzMDg4XHUzMDQ2XHVGRjAxJ1xuICAgICAgOiAnXHU5MDUzXHUzMDkyXHUzMEFGXHUzMEVBXHUzMEMzXHUzMEFGXHUzMDU5XHUzMDhCXHUzMDY4XHU1QzAxXHU5Mzk2XHUzMDY3XHUzMDREXHUzMDdFXHUzMDU5XHUzMDAyXHU0RUJBXHU5NTkzXHUzMDZGXHU5MDFBXHUzMDhDXHUzMDVBXHU3NkY0XHU1MjREXHUzMDZFXHU5MEU4XHU1QzRCXHUzMDZCXHU3NTU5XHUzMDdFXHUzMDhBXHUzMDAxXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDZGXHU5MDFBXHUzMDhDXHUzMDdFXHUzMDU5XHVGRjAxXHU1MTQ5XHUzMDYzXHUzMDY2XHUzMDQ0XHUzMDhCXHU5MDUzXHUzMDkyXHUzMEFGXHUzMEVBXHUzMEMzXHUzMEFGXHUzMDU3XHUzMDg4XHUzMDQ2XHVGRjAxJztcbiAgfSBlbHNlIGlmICh0dXQuc3RlcEluZGV4ID09PSA0KSB7XG4gICAgY29uc3QgYWxpZW4gPSBzdGF0ZS5jaGFyYWN0ZXJzLmZpbmQoKGMpID0+IGMua2luZCA9PT0gJ2FsaWVuJyk7XG4gICAgY29uc3QgYWltZWRBdDMgPSBhbGllbj8udGFyZ2V0Um9vbSA9PT0gMztcbiAgICB0dXQuY2FuU3RhcnRNb3ZlID0gYWltZWRBdDM7XG4gICAgdHV0LmhpZ2hsaWdodFJvb20gPSBhaW1lZEF0MyA/IHVuZGVmaW5lZCA6IDM7XG4gICAgdHV0Lmluc3RydWN0aW9uID0gYWltZWRBdDNcbiAgICAgID8gJ1x1MzA3MFx1MzA2M1x1MzA2MVx1MzA4QVx1RkYwMVx1NUI4N1x1NUI5OVx1NEVCQVx1MzA2RVx1ODg0Q1x1MzA0RFx1NTE0OFx1MzA5Mlx1OTBFOFx1NUM0QjNcdTMwNkJcdTU5MDlcdTY2RjRcdTMwNjdcdTMwNERcdTMwN0VcdTMwNTdcdTMwNUZcdTMwMDJcdTMwMENcdTc5RkJcdTUyRDVcdTk1OEJcdTU5Q0JcdTMwMERcdTMwNjdcdTRGQjVcdTc1NjVcdTMwNTdcdTMwODhcdTMwNDZcdUZGMDEnXG4gICAgICA6ICdcdTRGQjVcdTc1NjVcdTYyMjZcdTc1NjVcdTMwNjdcdTMwNkZcdTVCODdcdTVCOTlcdTRFQkFcdTMwOTJcdTMwQzlcdTMwRTlcdTMwQzNcdTMwQjBcdTMwNTdcdTMwNjZcdTg4NENcdTMwNERcdTUxNDhcdTMwOTJcdTU5MDlcdTMwNDhcdTMwODlcdTMwOENcdTMwN0VcdTMwNTlcdTMwMDJcdTVCODdcdTVCOTlcdTRFQkFcdTMwOTJcdTMwMENcdTkwRThcdTVDNEIzXHUzMDBEXHUzMDc4XHUzMEM5XHUzMEU5XHUzMEMzXHUzMEIwXHUzMDU3XHUzMDg4XHUzMDQ2XHVGRjAxJztcbiAgfVxufVxuXG4vKipcbiAqIEZvciBtdWx0aS10dXJuIHR1dG9yaWFsIHN0ZXBzIChTdGVwIDIpLCBzZXRzIHVwIHRoZSBkZXRlcm1pbmlzdGljIG5leHQgdHVybi5cbiAqIFJldHVybnMgdHJ1ZSBpZiB0aGUgc3RlcCBjb250aW51ZXMgdG8gYW5vdGhlciB0dXJuLCBvciBmYWxzZSBpZiB0aGUgc3RlcCBpcyBub3cgZmluaXNoZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwcmVwYXJlVHV0b3JpYWxOZXh0VHVybihzdGF0ZTogUHV6emxlU3RhdGUpOiBib29sZWFuIHtcbiAgY29uc3QgdHV0ID0gc3RhdGUudHV0b3JpYWw7XG4gIGlmIChzdGF0ZS5tb2RlICE9PSAndHV0b3JpYWwnIHx8ICF0dXQpIHJldHVybiBmYWxzZTtcblxuICBpZiAodHV0LnN0ZXBJbmRleCA9PT0gMSAmJiBzdGF0ZS50dXJuID09PSAxKSB7XG4gICAgc3RhdGUudHVybiA9IDI7XG4gICAgc3RhdGUucGhhc2UgPSAndGhpbmtpbmcnO1xuICAgIHN0YXRlLmJsb2NrZWRSb2Fkcy5jbGVhcigpO1xuXG4gICAgY29uc3QgYWxpZW5zID0gc3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ2FsaWVuJyk7XG4gICAgY29uc3QgaHVtYW5zID0gc3RhdGUuY2hhcmFjdGVycy5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ2h1bWFuJyk7XG5cbiAgICAvLyBGaXJzdCBhbGllbiBjcm9zc2VzIDIgLT4gMyAoaGl0cyB0aGUgbWluZSBsYWlkIGJ5IGFsZXJ0ZWQgaHVtYW4gb24gMi0zKVxuICAgIGlmIChhbGllbnNbMF0pIHtcbiAgICAgIGFsaWVuc1swXS5hbGllbk9yZGVyID0gMTtcbiAgICAgIGFsaWVuc1swXS5yb3V0ZSA9IFsyLCAzXTtcbiAgICAgIGFsaWVuc1swXS5pbml0aWFsUm91dGUgPSBbMiwgM107XG4gICAgICBhbGllbnNbMF0udGFyZ2V0Um9vbSA9IDM7XG4gICAgICBhbGllbnNbMF0uaW5pdGlhbFRhcmdldFJvb20gPSAzO1xuICAgICAgYWxpZW5zWzBdLnJlZGlyZWN0ZWRUaGlzVHVybiA9IGZhbHNlO1xuICAgIH1cbiAgICAvLyBTZWNvbmQgYWxpZW4gc2FmZWx5IG1vdmVzIDIgLT4gMVxuICAgIGlmIChhbGllbnNbMV0pIHtcbiAgICAgIGFsaWVuc1sxXS5hbGllbk9yZGVyID0gMjtcbiAgICAgIGFsaWVuc1sxXS5yb3V0ZSA9IFsyLCAxXTtcbiAgICAgIGFsaWVuc1sxXS5pbml0aWFsUm91dGUgPSBbMiwgMV07XG4gICAgICBhbGllbnNbMV0udGFyZ2V0Um9vbSA9IDE7XG4gICAgICBhbGllbnNbMV0uaW5pdGlhbFRhcmdldFJvb20gPSAxO1xuICAgICAgYWxpZW5zWzFdLnJlZGlyZWN0ZWRUaGlzVHVybiA9IGZhbHNlO1xuICAgIH1cbiAgICAvLyBBbGVydGVkIGh1bWFuIG1vdmVzIDMgLT4gMiAocGxhY2VzIG1pbmUgb24gcm9hZCAyLTMpXG4gICAgaWYgKGh1bWFuc1swXSkge1xuICAgICAgaHVtYW5zWzBdLm5ld2x5Qm9ybiA9IGZhbHNlO1xuICAgICAgaHVtYW5zWzBdLnJvdXRlID0gWzMsIDJdO1xuICAgICAgaHVtYW5zWzBdLmluaXRpYWxSb3V0ZSA9IFszLCAyXTtcbiAgICAgIGh1bWFuc1swXS50YXJnZXRSb29tID0gMjtcbiAgICAgIGh1bWFuc1swXS5pbml0aWFsVGFyZ2V0Um9vbSA9IDI7XG4gICAgICBodW1hbnNbMF0ucmVkaXJlY3RlZFRoaXNUdXJuID0gZmFsc2U7XG4gICAgfVxuXG4gICAgdHV0Lmluc3RydWN0aW9uID1cbiAgICAgICdcdTk2QTNcdTMwNkVcdTRFQkFcdTk1OTNcdTMwNENcdThCNjZcdTYyMTJcdTMwRTJcdTMwRkNcdTMwQzlcdUZGMDhcdUZGMDFcdUZGMDlcdTMwNkJcdUZGMDFcdTc5RkJcdTUyRDVcdTMwNjdcdTY3MDBcdTUyMURcdTMwNkJcdTkwMUFcdTMwNjNcdTMwNUZcdTkwNTNcdTMwNkJcdTU3MzBcdTk2RjdcdTMwOTJcdThBMkRcdTdGNkVcdTMwNTdcdTMwMDFcdThFMEZcdTMwOTNcdTMwNjBcdTVCODdcdTVCOTlcdTRFQkFcdTMwNkZcdTZEODhcdTZFQzVcdTMwNTdcdTMwN0VcdTMwNTlcdTMwMDJcdTMwMENcdTc5RkJcdTUyRDVcdTk1OEJcdTU5Q0JcdTMwMERcdTMwOTJcdTYyQkNcdTMwNURcdTMwNDZcdUZGMDEnO1xuICAgIHR1dC5jYW5TdGFydE1vdmUgPSB0cnVlO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcmV0dXJuIGZhbHNlO1xufVxuXG4vKipcbiAqIE1hcmtzIHRoZSBjdXJyZW50IHR1dG9yaWFsIHN0ZXAgYXMgY29tcGxldGVkIHdpdGggYSBjbGVhciB0YWtlYXdheSBtZXNzYWdlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbWFya1R1dG9yaWFsU3RlcENvbXBsZXRlZChzdGF0ZTogUHV6emxlU3RhdGUpOiB2b2lkIHtcbiAgY29uc3QgdHV0ID0gc3RhdGUudHV0b3JpYWw7XG4gIGlmIChzdGF0ZS5tb2RlICE9PSAndHV0b3JpYWwnIHx8ICF0dXQpIHJldHVybjtcblxuICB0dXQuc3RlcENvbXBsZXRlZCA9IHRydWU7XG4gIHR1dC5jYW5TdGFydE1vdmUgPSBmYWxzZTtcbiAgdHV0LmhpZ2hsaWdodFJvYWQgPSB1bmRlZmluZWQ7XG4gIHR1dC5oaWdobGlnaHRSb29tID0gdW5kZWZpbmVkO1xuICB0dXQuYWxsQ29tcGxldGVkID0gdHV0LnN0ZXBJbmRleCA+PSB0dXQudG90YWxTdGVwcyAtIDE7XG5cbiAgZm9yIChjb25zdCBjaCBvZiBzdGF0ZS5jaGFyYWN0ZXJzKSB7XG4gICAgY2gudGFyZ2V0Um9vbSA9IG51bGw7XG4gICAgY2gucm91dGUgPSBbY2gucm9vbV07XG4gIH1cblxuICBjb25zdCB0YWtlYXdheXMgPSBbXG4gICAgJ1x1MzBBRlx1MzBFQVx1MzBBMlx1RkYwMVx1NTQwQ1x1MzA1OFx1OTBFOFx1NUM0Qlx1MzA2N1x1NUI4N1x1NUI5OVx1NEVCQSBcdTIyNjcgXHU0RUJBXHU5NTkzXHUzMDZCXHUzMDZBXHUzMDhCXHUzMDY4XHUzMDAxXHU0RUJBXHU5NTkzXHUzMDZGXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDZCXHU1OTA5XHUzMDhGXHUzMDhBXHUzMDdFXHUzMDU5XHUzMDAyJyxcbiAgICAnXHUzMEFGXHUzMEVBXHUzMEEyXHVGRjAxXHU4QjY2XHU2MjEyXHUzMEUyXHUzMEZDXHUzMEM5XHUzMDZFXHU0RUJBXHU5NTkzXHUzMDRDXHU1NzMwXHU5NkY3XHUzMDkyXHU4QTJEXHU3RjZFXHUzMDU3XHUzMDAxXHU4RTBGXHUzMDkzXHUzMDYwXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDRDXHU2RDg4XHU2RUM1XHUzMDU3XHUzMDdFXHUzMDU3XHUzMDVGXHVGRjAxJyxcbiAgICAnXHUzMEFGXHUzMEVBXHUzMEEyXHVGRjAxXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDRDXHUzMDQ0XHUzMDZBXHUzMDQ0XHU5MEU4XHU1QzRCXHUzMDZCXHU0RUJBXHU5NTkzXHUzMDRDMlx1NEVCQVx1MzA1RFx1MzA4RFx1MzA0Nlx1MzA2OFx1MzAwMVx1NjVCMFx1MzA1N1x1MzA0NFx1NEVCQVx1OTU5M1x1MzA0Q1x1OEE5NVx1NzUxRlx1MzA1N1x1MzA3RVx1MzA1OVx1MzAwMicsXG4gICAgJ1x1MzBBRlx1MzBFQVx1MzBBMlx1RkYwMVx1NUMwMVx1OTM5Nlx1MzA1N1x1MzA1Rlx1OTA1M1x1MzA2Rlx1NEVCQVx1OTU5M1x1MzA2MFx1MzA1MVx1MzA0Q1x1OTAxQVx1MzA4Q1x1MzA1QVx1MzAwMVx1NUI4N1x1NUI5OVx1NEVCQVx1MzA2Rlx1MzA1RFx1MzA2RVx1MzA3RVx1MzA3RVx1OTAxQVx1OTA0RVx1MzA2N1x1MzA0RFx1MzA3RVx1MzA1N1x1MzA1Rlx1RkYwMScsXG4gICAgJ1x1MzBDMVx1MzBFNVx1MzBGQ1x1MzBDOFx1MzBFQVx1MzBBMlx1MzBFQlx1NUI4Q1x1NEU4Nlx1RkYwMVx1MzA1M1x1MzA4Q1x1MzA2N1x1NkU5Nlx1NTA5OVx1NEUwN1x1N0FFRlx1MzAwMlx1NTk3RFx1MzA0RFx1MzA2QVx1NjIyNlx1NzU2NVx1MzBFMlx1MzBGQ1x1MzBDOVx1MzA2N1x1OTA0QVx1MzA5M1x1MzA2N1x1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMScsXG4gIF07XG4gIHR1dC5pbnN0cnVjdGlvbiA9IHRha2Vhd2F5c1t0dXQuc3RlcEluZGV4XSA/PyB0YWtlYXdheXNbdGFrZWF3YXlzLmxlbmd0aCAtIDFdO1xufVxuIiwgImltcG9ydCB7IEdhbWVNb2RlLCBPdXRjb21lLCBQaGFzZSwgUHV6emxlU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU2VsZWN0TW9kZTogKG1vZGU6IEdhbWVNb2RlKSA9PiB2b2lkO1xuICBvblJldHVyblRvVGl0bGU6ICgpID0+IHZvaWQ7XG4gIG9uU3RhcnRNb3ZlOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxOZXh0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uUnVsZXNPcGVuQ2hhbmdlOiAob3BlbjogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgaHVkTW9kZVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1vZGUtcGlsbCcpITtcbiAgcHJpdmF0ZSBodWRNb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb2RlJykhO1xuICBwcml2YXRlIGh1ZFN0YXRzR3JvdXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXRzLWdyb3VwJyk7XG4gIHByaXZhdGUgaHVkVHVyblBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXR1cm4tcGlsbCcpITtcbiAgcHJpdmF0ZSBodWRUdXJuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10dXJuJykhO1xuICBwcml2YXRlIGh1ZE9wc1BpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9wcy1waWxsJykhO1xuICBwcml2YXRlIGh1ZE9wcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3BzJykhO1xuICBwcml2YXRlIGh1ZE9wc01heCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3BzLW1heCcpITtcbiAgcHJpdmF0ZSBodWRQaGFzZVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBoYXNlLXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkUGhhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBoYXNlJykhO1xuICBwcml2YXRlIGh1ZENvdW50UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY291bnQtcGlsbCcpITtcbiAgcHJpdmF0ZSBodWRIdW1hbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWh1bWFucycpITtcbiAgcHJpdmF0ZSBodWRBbGllbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFsaWVucycpITtcbiAgcHJpdmF0ZSBodWRIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oaW50JykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1wYW5lbCcpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0ZXBzJykhO1xuICBwcml2YXRlIHR1dG9yaWFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRleHQnKSE7XG4gIHByaXZhdGUgYnRuVHV0b3JpYWxOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXRvcmlhbC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnb2FsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvYWwtYmFubmVyJykhO1xuICBwcml2YXRlIGdvYWxCYW5uZXJNb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvYWwtYmFubmVyLW1vZGUnKSE7XG4gIHByaXZhdGUgZ29hbEJhbm5lclRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ29hbC1iYW5uZXItdGV4dCcpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0TW92ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbW92ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJ1bGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ydWxlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJ1bGVzQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJ1bGVzLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTW9kZUludmFzaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLWludmFzaW9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTW9kZVN1cnZpdmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLXN1cnZpdmFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTW9kZVR1dG9yaWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLXR1dG9yaWFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmljdG9yeVJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LXJldHJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmljdG9yeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LXRpdGxlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2FtZW92ZXJSZXRyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2FtZW92ZXItcmV0cnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HYW1lb3ZlclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nYW1lb3Zlci10aXRsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dEludmFzaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtaW52YXNpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRTdXJ2aXZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXN1cnZpdmFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC10aXRsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcnVsZXNUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydWxlcy10aXRsZScpITtcbiAgcHJpdmF0ZSBydWxlc0NvbnRlbnRJbnZhc2lvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydWxlcy1jb250ZW50LWludmFzaW9uJykhO1xuICBwcml2YXRlIHJ1bGVzQ29udGVudFN1cnZpdmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3J1bGVzLWNvbnRlbnQtc3Vydml2YWwnKSE7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS10aXRsZScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3ViJykhO1xuICBwcml2YXRlIGdhbWVvdmVyU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXN1YicpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlckRlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItZGVzYycpITtcblxuICBwcml2YXRlIHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcnVsZXNPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3J1bGVzLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykhO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICBwcml2YXRlIHR1dG9yaWFsQ29tcGxldGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNvbXBsZXRlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdG9hc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdCcpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJhbm5lclRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBydWxlc09wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbENvbXBsZXRlT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcywgaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oaW5pdGlhbE11dGVkKTtcblxuICAgIHRoaXMuYnRuTW9kZUludmFzaW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZXRUdXRvcmlhbENvbXBsZXRlT3BlbihmYWxzZSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdE1vZGUoJ2ludmFzaW9uJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk1vZGVTdXJ2aXZhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2V0VHV0b3JpYWxDb21wbGV0ZU9wZW4oZmFsc2UpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RNb2RlKCdzdXJ2aXZhbCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Nb2RlVHV0b3JpYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldFR1dG9yaWFsQ29tcGxldGVPcGVuKGZhbHNlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0TW9kZSgndHV0b3JpYWwnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0SW52YXNpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldFR1dG9yaWFsQ29tcGxldGVPcGVuKGZhbHNlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0TW9kZSgnaW52YXNpb24nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0U3Vydml2YWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldFR1dG9yaWFsQ29tcGxldGVPcGVuKGZhbHNlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0TW9kZSgnc3Vydml2YWwnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0VGl0bGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldFR1dG9yaWFsQ29tcGxldGVPcGVuKGZhbHNlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmV0dXJuVG9UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UaXRsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJ1bGVzT3BlbikgdGhpcy5zZXRSdWxlc09wZW4oZmFsc2UpO1xuICAgICAgdGhpcy5zZXRUdXRvcmlhbENvbXBsZXRlT3BlbihmYWxzZSk7XG4gICAgICB0aGlzLmhpZGVNb2RlQmFubmVyKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJldHVyblRvVGl0bGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnRNb3ZlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucnVsZXNPcGVuKSByZXR1cm47XG4gICAgICB0aGlzLmhpZGVNb2RlQmFubmVyKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0TW92ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5UdXRvcmlhbE5leHQuZGF0YXNldC5jb21wbGV0ZSA9PT0gJ3RydWUnKSB7XG4gICAgICAgIHRoaXMuc2V0VHV0b3JpYWxDb21wbGV0ZU9wZW4odHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblR1dG9yaWFsTmV4dCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucnVsZXNPcGVuKSB0aGlzLnNldFJ1bGVzT3BlbihmYWxzZSk7XG4gICAgICB0aGlzLnNldFR1dG9yaWFsQ29tcGxldGVPcGVuKGZhbHNlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WaWN0b3J5UmV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVmljdG9yeVRpdGxlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXR1cm5Ub1RpdGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdhbWVvdmVyUmV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2FtZW92ZXJUaXRsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmV0dXJuVG9UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SdWxlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2V0UnVsZXNPcGVuKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SdWxlc0Nsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZXRSdWxlc09wZW4oZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ydWxlc092ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnJ1bGVzT3ZlcmxheSkge1xuICAgICAgICB0aGlzLnNldFJ1bGVzT3BlbihmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmdvYWxCYW5uZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVNb2RlQmFubmVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVGl0bGVNdXRlPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24obXV0ZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgaXNSdWxlc09wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucnVsZXNPcGVuO1xuICB9XG5cbiAgc2V0UnVsZXNPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnJ1bGVzT3BlbiA9IG9wZW47XG4gICAgdGhpcy5ydWxlc092ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnb3BlbicsIG9wZW4pO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUnVsZXNPcGVuQ2hhbmdlKG9wZW4pO1xuICB9XG5cbiAgc2V0VHV0b3JpYWxDb21wbGV0ZU9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZU9wZW4gPSBvcGVuO1xuICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnb3BlbicsIG9wZW4pO1xuICB9XG5cbiAgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGljb24gPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gaWNvbjtcbiAgICBpZiAodGhpcy5idG5UaXRsZU11dGUpIHtcbiAgICAgIHRoaXMuYnRuVGl0bGVNdXRlLnRleHRDb250ZW50ID0gaWNvbjtcbiAgICB9XG4gIH1cblxuICBzaG93TW9kZUJhbm5lcihtb2RlOiAnaW52YXNpb24nIHwgJ3N1cnZpdmFsJyk6IHZvaWQge1xuICAgIGNvbnN0IGlzU3Vydml2YWwgPSBtb2RlID09PSAnc3Vydml2YWwnO1xuICAgIHRoaXMuZ29hbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdiYW5uZXItaW52YXNpb24nLCAnYmFubmVyLXN1cnZpdmFsJyk7XG4gICAgdGhpcy5nb2FsQmFubmVyLmNsYXNzTGlzdC5hZGQoaXNTdXJ2aXZhbCA/ICdiYW5uZXItc3Vydml2YWwnIDogJ2Jhbm5lci1pbnZhc2lvbicpO1xuICAgIHRoaXMuZ29hbEJhbm5lck1vZGUudGV4dENvbnRlbnQgPSBpc1N1cnZpdmFsID8gJ1x1NzUxRlx1NUI1OFx1NjIyNlx1NzU2NScgOiAnXHU0RkI1XHU3NTY1XHU2MjI2XHU3NTY1JztcbiAgICB0aGlzLmdvYWxCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gaXNTdXJ2aXZhbFxuICAgICAgPyAnXHVGRjEzXHUzMEJGXHUzMEZDXHUzMEYzXHU0RUU1XHU1MTg1XHUzMDZCXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDkyXHU0RTBBXHU1NkRFXHUzMDhDXHVGRjAxJ1xuICAgICAgOiAnXHVGRjE0XHUzMEJGXHUzMEZDXHUzMEYzXHU0RUU1XHU1MTg1XHUzMDZCXHU0RUJBXHU5NTkzXHUzMDkyXHU2RUM1XHUzMDdDXHUzMDVCXHVGRjAxJztcblxuICAgIHRoaXMuZ29hbEJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuYmFubmVyVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVNb2RlQmFubmVyKCk7XG4gICAgfSwgMjIwMCk7XG4gIH1cblxuICBoaWRlTW9kZUJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmdvYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLmJhbm5lclRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYmFubmVyVGltZXIpO1xuICAgICAgdGhpcy5iYW5uZXJUaW1lciA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb25NcyA9IDE4MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHN5bmMoc3RhdGU6IFB1enpsZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgaXNUdXRvcmlhbCA9IHN0YXRlLm1vZGUgPT09ICd0dXRvcmlhbCc7XG4gICAgY29uc3QgaXNTdXJ2aXZhbCA9IHN0YXRlLm1vZGUgPT09ICdzdXJ2aXZhbCc7XG4gICAgY29uc3QgaHVtYW5zQ291bnQgPSBzdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gYy5raW5kID09PSAnaHVtYW4nKS5sZW5ndGg7XG4gICAgY29uc3QgYWxpZW5zQ291bnQgPSBzdGF0ZS5jaGFyYWN0ZXJzLmZpbHRlcigoYykgPT4gYy5raW5kID09PSAnYWxpZW4nKS5sZW5ndGg7XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmhpZGVNb2RlQmFubmVyKCk7XG4gICAgICB0aGlzLnNldFR1dG9yaWFsQ29tcGxldGVPcGVuKGZhbHNlKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZE1vZGUudGV4dENvbnRlbnQgPSBpc1R1dG9yaWFsID8gJ1x1MzBDMVx1MzBFNVx1MzBGQ1x1MzBDOFx1MzBFQVx1MzBBMlx1MzBFQicgOiBpc1N1cnZpdmFsID8gJ1x1NzUxRlx1NUI1OFx1NjIyNlx1NzU2NScgOiAnXHU0RkI1XHU3NTY1XHU2MjI2XHU3NTY1JztcbiAgICB0aGlzLmh1ZE1vZGVQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ21vZGUtaW52YXNpb24nLCAnbW9kZS1zdXJ2aXZhbCcsICdtb2RlLXR1dG9yaWFsJyk7XG4gICAgdGhpcy5odWRNb2RlUGlsbC5jbGFzc0xpc3QuYWRkKGBtb2RlLSR7c3RhdGUubW9kZX1gKTtcblxuICAgIC8vIEhpZGUgc3RhbmRhcmQgbWF0Y2ggcGlsbHMgZHVyaW5nIHR1dG9yaWFsIGZvciBhIGNsZWFuLCBmb2N1c2VkIHNjcmVlblxuICAgIGlmICh0aGlzLmh1ZFN0YXRzR3JvdXApIHtcbiAgICAgIHRoaXMuaHVkU3RhdHNHcm91cC5zdHlsZS5kaXNwbGF5ID0gaXNUdXRvcmlhbCA/ICdub25lJyA6ICdmbGV4JztcbiAgICB9XG4gICAgdGhpcy5odWRUdXJuUGlsbC5zdHlsZS5kaXNwbGF5ID0gaXNUdXRvcmlhbCA/ICdub25lJyA6ICdmbGV4JztcbiAgICB0aGlzLmh1ZE9wc1BpbGwuc3R5bGUuZGlzcGxheSA9IGlzVHV0b3JpYWwgPyAnbm9uZScgOiAnZmxleCc7XG4gICAgdGhpcy5odWRQaGFzZVBpbGwuc3R5bGUuZGlzcGxheSA9IGlzVHV0b3JpYWwgPyAnbm9uZScgOiAnZmxleCc7XG4gICAgdGhpcy5odWRDb3VudFBpbGwuc3R5bGUuZGlzcGxheSA9IGlzVHV0b3JpYWwgPyAnbm9uZScgOiAnZmxleCc7XG4gICAgdGhpcy5idG5SdWxlcy5zdHlsZS5kaXNwbGF5ID0gaXNUdXRvcmlhbCA/ICdub25lJyA6ICdpbmxpbmUtZmxleCc7XG5cbiAgICB0aGlzLmh1ZFR1cm4udGV4dENvbnRlbnQgPSBgVFVSTiAke3N0YXRlLnR1cm59IC8gJHtzdGF0ZS5tYXhUdXJuc31gO1xuICAgIHRoaXMuaHVkT3BzLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLm9wZXJhdGlvbnNVc2VkKTtcbiAgICB0aGlzLmh1ZE9wc01heC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5tYXhPcGVyYXRpb25zKTtcbiAgICB0aGlzLmh1ZEh1bWFucy50ZXh0Q29udGVudCA9IGBcdTRFQkFcdTk1OTMgJHtodW1hbnNDb3VudH1gO1xuICAgIHRoaXMuaHVkQWxpZW5zLnRleHRDb250ZW50ID0gYFx1NUI4N1x1NUI5OVx1NEVCQSAke2FsaWVuc0NvdW50fWA7XG5cbiAgICBjb25zdCBwaGFzZVRleHQ6IFJlY29yZDxQaGFzZSwgc3RyaW5nPiA9IHtcbiAgICAgIHRoaW5raW5nOiAnXHU2MDFEXHU4MDAzJyxcbiAgICAgIG1vdmluZzogJ1x1NzlGQlx1NTJENScsXG4gICAgICByZXN1bHQ6ICdcdTdENTBcdTY3OUMnLFxuICAgIH07XG4gICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9IHBoYXNlVGV4dFtzdGF0ZS5waGFzZV07XG5cbiAgICB0aGlzLmh1ZFBoYXNlUGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdwaGFzZS10aGlua2luZycsICdwaGFzZS1tb3ZpbmcnLCAncGhhc2UtcmVzdWx0Jyk7XG4gICAgdGhpcy5odWRQaGFzZVBpbGwuY2xhc3NMaXN0LmFkZChgcGhhc2UtJHtzdGF0ZS5waGFzZX1gKTtcblxuICAgIC8vIFR1dG9yaWFsIHBhbmVsIHN5bmNcbiAgICBjb25zdCB0dXQgPSBzdGF0ZS50dXRvcmlhbDtcbiAgICBpZiAoaXNUdXRvcmlhbCAmJiB0dXQgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxQYW5lbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBgU1RFUCAke3R1dC5zdGVwSW5kZXggKyAxfSAvICR7dHV0LnRvdGFsU3RlcHN9XHUzMDAwJHt0dXQudGl0bGV9YDtcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LnRleHRDb250ZW50ID0gdHV0Lmluc3RydWN0aW9uO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbERvdHModHV0LnN0ZXBJbmRleCwgdHV0LnRvdGFsU3RlcHMsIHR1dC5zdGVwQ29tcGxldGVkKTtcblxuICAgICAgdGhpcy5idG5UdXRvcmlhbE5leHQuc3R5bGUuZGlzcGxheSA9IHR1dC5zdGVwQ29tcGxldGVkID8gJ2lubGluZS1mbGV4JyA6ICdub25lJztcbiAgICAgIHRoaXMuYnRuVHV0b3JpYWxOZXh0LmRhdGFzZXQuY29tcGxldGUgPSB0dXQuYWxsQ29tcGxldGVkID8gJ3RydWUnIDogJ2ZhbHNlJztcbiAgICAgIHRoaXMuYnRuVHV0b3JpYWxOZXh0LnRleHRDb250ZW50ID0gdHV0LmFsbENvbXBsZXRlZCA/ICdcdTMwQzFcdTMwRTVcdTMwRkNcdTMwQzhcdTMwRUFcdTMwQTJcdTMwRUJcdTVCOENcdTRFODZcdUZGMDEnIDogJ1x1NkIyMVx1MzA3OCBcdTIxOTInO1xuXG4gICAgICB0aGlzLmJ0blN0YXJ0TW92ZS5zdHlsZS5kaXNwbGF5ID0gdHV0LnN0ZXBDb21wbGV0ZWQgPyAnbm9uZScgOiAnaW5saW5lLWZsZXgnO1xuICAgICAgdGhpcy5idG5TdGFydE1vdmUuZGlzYWJsZWQgPVxuICAgICAgICBzdGF0ZS5waGFzZSAhPT0gJ3RoaW5raW5nJyB8fCAhdHV0LmNhblN0YXJ0TW92ZSB8fCB0aGlzLnJ1bGVzT3BlbjtcbiAgICAgIHRoaXMuaHVkSGludC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5idG5UdXRvcmlhbE5leHQuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIHRoaXMuYnRuU3RhcnRNb3ZlLnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWZsZXgnO1xuXG4gICAgICBjb25zdCBjYW5TdGFydE1vdmUgPVxuICAgICAgICBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzdGF0ZS5waGFzZSA9PT0gJ3RoaW5raW5nJyAmJiAhdGhpcy5ydWxlc09wZW47XG4gICAgICB0aGlzLmJ0blN0YXJ0TW92ZS5kaXNhYmxlZCA9ICFjYW5TdGFydE1vdmU7XG5cbiAgICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3RoaW5raW5nJykge1xuICAgICAgICB0aGlzLmh1ZEhpbnQuc3R5bGUuZGlzcGxheSA9ICcnO1xuICAgICAgICB0aGlzLmh1ZEhpbnQudGV4dENvbnRlbnQgPSBpc1N1cnZpdmFsXG4gICAgICAgICAgPyAnXHU5MDUzXHUzMEFGXHUzMEVBXHUzMEMzXHUzMEFGXHVGRjFBXHU1QzAxXHU5Mzk2XHVGRjA4XHU0RUJBXHU5NTkzXHUzMDZFXHUzMDdGXHU5MDFBXHU4ODRDXHU0RTBEXHU1M0VGXHVGRjA5J1xuICAgICAgICAgIDogJ1x1OTA1M1x1MzBBRlx1MzBFQVx1MzBDM1x1MzBBRlx1RkYxQVx1NUMwMVx1OTM5NiBcdUZGMEYgXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMEM5XHUzMEU5XHUzMEMzXHUzMEIwXHVGRjFBXHU3OUZCXHU1MkQ1XHU1OTA5XHU2NkY0JztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaHVkSGludC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucnVsZXNUaXRsZS50ZXh0Q29udGVudCA9IGlzU3Vydml2YWwgPyAnXHUzMEVCXHUzMEZDXHUzMEVCIFx1MjAxNCBcdTc1MUZcdTVCNThcdTYyMjZcdTc1NjUnIDogJ1x1MzBFQlx1MzBGQ1x1MzBFQiBcdTIwMTQgXHU0RkI1XHU3NTY1XHU2MjI2XHU3NTY1JztcbiAgICB0aGlzLnJ1bGVzQ29udGVudEludmFzaW9uLnN0eWxlLmRpc3BsYXkgPSBpc1N1cnZpdmFsID8gJ25vbmUnIDogJ2Jsb2NrJztcbiAgICB0aGlzLnJ1bGVzQ29udGVudFN1cnZpdmFsLnN0eWxlLmRpc3BsYXkgPSBpc1N1cnZpdmFsID8gJ2Jsb2NrJyA6ICdub25lJztcblxuICAgIGlmIChpc1N1cnZpdmFsKSB7XG4gICAgICB0aGlzLnZpY3RvcnlUaXRsZS50ZXh0Q29udGVudCA9ICdcdTI2MDZcdTc1MUZcdTVCNThcdTYyMTBcdTUyOUZcdTI2MDYnO1xuICAgICAgdGhpcy52aWN0b3J5U3ViLnRleHRDb250ZW50ID1cbiAgICAgICAgYWxpZW5zQ291bnQgPT09IDAgPyAnXHU1Qjg3XHU1Qjk5XHU0RUJBXHUzMDkyXHU1MTY4XHU2RUM1XHUzMDU1XHUzMDVCXHUzMDVGXHVGRjAxJyA6ICdcdTRFQkFcdTk1OTNcdTMwNENcdTVCODdcdTVCOTlcdTRFQkFcdTMwOTJcdTRFMEFcdTU2REVcdTMwNjNcdTMwNUZcdUZGMDEnO1xuICAgICAgaWYgKGh1bWFuc0NvdW50ID09PSAwKSB7XG4gICAgICAgIHRoaXMuZ2FtZW92ZXJTdWIudGV4dENvbnRlbnQgPSAnXHU0RUJBXHU5ODVFXHU2RUM1XHU0RUExXHUyMDI2JztcbiAgICAgICAgdGhpcy5nYW1lb3ZlckRlc2MudGV4dENvbnRlbnQgPSAnXHUzMDU5XHUzMDc5XHUzMDY2XHUzMDZFXHU0RUJBXHU5NTkzXHUzMDRDXHU0RkI1XHU3NTY1XHUzMDU1XHUzMDhDXHUzMDdFXHUzMDU3XHUzMDVGJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2FtZW92ZXJTdWIudGV4dENvbnRlbnQgPSAnXHU3NTFGXHU1QjU4XHU1OTMxXHU2NTU3XHUyMDI2JztcbiAgICAgICAgdGhpcy5nYW1lb3ZlckRlc2MudGV4dENvbnRlbnQgPSBgXHU0RUJBXHU5NTkzICR7aHVtYW5zQ291bnR9XHU0RUJBIHZzIFx1NUI4N1x1NUI5OVx1NEVCQSAke2FsaWVuc0NvdW50fVx1NEVCQWA7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmljdG9yeVRpdGxlLnRleHRDb250ZW50ID0gJ1x1MjYwNlx1NEZCNVx1NzU2NVx1NUI4Q1x1NEU4Nlx1MjYwNic7XG4gICAgICB0aGlzLnZpY3RvcnlTdWIudGV4dENvbnRlbnQgPSAnXHUzMDU5XHUzMDc5XHUzMDY2XHUzMDZFXHU0RUJBXHU5NTkzXHUzMDkyXHU1OTA5XHU2M0RCXHUzMDU3XHUzMDVGXHVGRjAxJztcbiAgICAgIHRoaXMuZ2FtZW92ZXJTdWIudGV4dENvbnRlbnQgPSAnXHU0RkI1XHU3NTY1XHU1OTMxXHU2NTU3XHUyMDI2JztcbiAgICAgIHRoaXMuZ2FtZW92ZXJEZXNjLnRleHRDb250ZW50ID0gYCR7c3RhdGUubWF4VHVybnN9XHUzMEJGXHUzMEZDXHUzMEYzXHU0RUU1XHU1MTg1XHUzMDZCXHU2RUM1XHUzMDdDXHUzMDVCXHUzMDdFXHUzMDVCXHUzMDkzXHUzMDY3XHUzMDU3XHUzMDVGYDtcbiAgICB9XG5cbiAgICB0aGlzLnVpTGF5ZXIuc3R5bGUuZGlzcGxheSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyA/ICdub25lJyA6ICdmbGV4JztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdvcGVuJywgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLnN5bmNFbmRPdmVybGF5KHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IHN0YXRlLm91dGNvbWUgOiAnbm9uZScpO1xuXG4gICAgaWYgKCFpc1R1dG9yaWFsICYmIHRoaXMudHV0b3JpYWxDb21wbGV0ZU9wZW4pIHtcbiAgICAgIHRoaXMuc2V0VHV0b3JpYWxDb21wbGV0ZU9wZW4oZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxEb3RzKHN0ZXBJbmRleDogbnVtYmVyLCB0b3RhbFN0ZXBzOiBudW1iZXIsIHN0ZXBDb21wbGV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBsZXQgaHRtbCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG90YWxTdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBkb25lID0gaSA8IHN0ZXBJbmRleCB8fCAoaSA9PT0gc3RlcEluZGV4ICYmIHN0ZXBDb21wbGV0ZWQpO1xuICAgICAgY29uc3QgYWN0aXZlID0gaSA9PT0gc3RlcEluZGV4ICYmICFzdGVwQ29tcGxldGVkO1xuICAgICAgY29uc3QgY2xzID0gZG9uZSA/ICd0dXQtZG90IGRvbmUnIDogYWN0aXZlID8gJ3R1dC1kb3QgYWN0aXZlJyA6ICd0dXQtZG90JztcbiAgICAgIGh0bWwgKz0gYDxzcGFuIGNsYXNzPVwiJHtjbHN9XCI+JHtpICsgMX08L3NwYW4+YDtcbiAgICB9XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBzLmlubmVySFRNTCA9IGh0bWw7XG4gIH1cblxuICBwcml2YXRlIHN5bmNFbmRPdmVybGF5KG91dGNvbWU6IE91dGNvbWUpOiB2b2lkIHtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ29wZW4nLCBvdXRjb21lID09PSAndmljdG9yeScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ29wZW4nLCBvdXRjb21lID09PSAnZGVmZWF0Jyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQztBQUduQixpQkFBSyxXQUFXO0FBR2hCLGlCQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGlCQUFLLGdCQUFnQjtBQUdyQixpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssU0FBUyxDQUFDO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssYUFBYyxPQUFPLFdBQVcsZUFBZSxPQUFPLFlBQWEsT0FBTyxZQUFZO0FBRzNGLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxjQUFjO0FBQ25CLGlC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OUIsaUJBQVcsTUFBTSxTQUFTLE1BQU07QUFDaEMsaUJBQVcsTUFBTSxVQUFVLE1BQU07QUFDakMsaUJBQVcsTUFBTSxPQUFPLE1BQU07QUFDOUIsaUJBQVcsTUFBTSxXQUFXLE1BQU07QUFDbEMsaUJBQVcsTUFBTSxRQUFRLE1BQU07QUFDL0IsaUJBQVcsTUFBTSxpQkFBaUIsTUFBTTtBQUN4QyxpQkFBVyxNQUFNLGdCQUFnQixNQUFNO0FBQ3ZDLGlCQUFXLE1BQU0sa0JBQWtCO0FBQ25DLGlCQUFXLE1BQU0sa0JBQWtCO0FBQ25DLGlCQUFXLE1BQU0sUUFDZixNQUFNLFNBQVMsYUFBYSxrQkFBa0IsSUFBSTtBQUNwRCxpQkFBVyxNQUFNLFFBQVEsTUFBTSxXQUFXLE1BQU0sT0FBTztBQUN2RCxpQkFBVyxNQUFNLFNBQVM7QUFBQSxRQUN4QixHQUFHLGNBQWMsWUFBWSxPQUFPO0FBQUEsUUFDcEMsR0FBRyxNQUFNO0FBQUEsTUFDWDtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJpbXBvcnRfcGhhc2VyIiwgInJlcyIsICJQaGFzZXIiLCAiYm9yZGVyQ29sIiwgImFycm93Q29sIiwgIlBoYXNlciJdCn0K
