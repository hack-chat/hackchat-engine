import { OPCodes } from '../util/Constants.js';

/**
  * This class handles parsing of the data of a `whisper` event
  */
class WhisperStruct {
  /**
    * @param {Channel} channel Channel that the whisper was sent through
    * @param {User} user User whomst'd sent the whisper
    * @param {object} data Incoming event data
    * @param {Client} client Main client reference
    */
  constructor(client, data) {
    /**
      * Add client reference
      * @type {Client}
      * @readonly
      */
    Object.defineProperty(this, 'client', { value: client });

    if (data) this.setup(data);
  }

  /**
    * Fill in this structure with provided data
    * @param {object} data Incoming event data
    * @returns {void}
    */
  setup(data) {
    /**
      * The channel the event occured in
      * @type {string}
      */
    this.channel = data.channel;

    /**
      * The user id who sent the whisper
      * @type {number}
      */
    this.fromId = data.from;

    /**
      * The user who sent the whisper
      * @type {User}
      */
    this.from = this.client.users.find((val) => val.userid === data.from);

    /**
      * Whisper was sent by this client
      * @type {boolean}
      */
    this.fromMe = false;
    if (this.client.myUser && data.from === this.client.myUser.userid) {
      this.fromMe = true;
    }

    /**
      * The user who got the whisper
      * @type {User}
      */
    this.to = this.client.users.find((val) => val.userid === data.to);

    /**
      * The content of the whispered message
      * @type {string}
      */
    this.content = data.text;

    /**
      * The timestamp the whisper was sent at
      * @type {Date}
      */
    this.timestamp = new Date();
  }

  /**
    * Get creation timestamp as Date
    * @type {Date}
    * @readonly
    */
  get createdAt() {
    return new Date(this.timestamp);
  }

  /**
    * Send a reply to the whisperer
    * @param {string} text The content for the message
    * @returns {Promise}
    * @example
    * // Replying to a whisper:
    * incomingWhisper.reply('This has been whispered')
    *   .then(sent => console.log(`Sent a whisper to ${sent.from}`))
    *   .catch(console.error);
    */
  reply(text) {
    return new Promise((resolve, reject) => {
      const targetUserId = this.from ? this.from.userid : this.fromId;
      if (typeof targetUserId !== 'number') {
        reject(new Error('Cannot reply to whisper: missing target userid'));
        return;
      }

      this.client.ws.send({
        cmd: OPCodes.WHISPER,
        channel: this.channel,
        userid: targetUserId,
        text,
      });
      resolve(this);
    });
  }

  /**
    * When referenced as a string, output the content instead of an object type
    * @returns {string}
    */
  toString() {
    return this.content;
  }
}

export default WhisperStruct;
