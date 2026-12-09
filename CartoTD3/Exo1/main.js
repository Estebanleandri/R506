import * as THREE from 'three';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

const API_KEY = 'rc_live_f0305d63d36a41d0aede0aee840da72c'

const scene = new THREE.Scene();
scene.background = new THREE.Color('black');
scene.fog = new THREE.Fog( 0xcccccc, 1, 40 );

const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );
camera.position.set(0, 0, 3); 

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
document.body.appendChild( renderer.domElement );

const color = 0xFFFFFF;
const intensity = 3;
const light = new THREE.AmbientLight( color, intensity );
scene.add( light );

class ColorGUIHelper {
    constructor(object,prop) {
        this.object = object;
        this.prop = prop;
    }
    get value(){
        return '#' + this.object[this.prop].getHexString();
    }
    set value(hexString){
        this.object[this.prop].set(hexString);
    }
}

const gui = new GUI();
gui.addColor(new ColorGUIHelper(light, 'color'), 'value').name('color');
gui.add(light, 'intensity', 0, 5, 0.01)

const loader = new THREE.TextureLoader();

function loadColorTexture(path){
    const texture = loader.load(path);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

const geometry = new THREE.SphereGeometry( 1, 64, 64 );
const material =   new THREE.MeshPhongMaterial({ map: loadColorTexture('./earth_day_4096.jpg') })
const earth = new THREE.Mesh( geometry, material );
scene.add( earth );


let positionGPS;
let sword;
const loaderobj = new OBJLoader();
loaderobj.load('./MasterSwordZelda.obj', function (object) {
    sword = object;
    sword.scale.set(0.003,0.003, 0.003);
    sword.rotation.x = Math.PI / 2;
    earth.add(sword);
    placerSword();
});


function latLonToVector3(lat, lon, radius) {
    const phi = THREE.MathUtils.degToRad(lat);
    const lambda = THREE.MathUtils.degToRad(lon);

    const x = radius * Math.cos(phi) * Math.cos(lambda);
    const y = radius * Math.sin(phi);
    const z = -radius * Math.cos(phi) * Math.sin(lambda);

    return new THREE.Vector3(x, y, z);
}

function placerSword() {
    if (!sword || !positionGPS) return;

    sword.position.copy(
        latLonToVector3(positionGPS.latitude, positionGPS.longitude, 1 )
    );
}



navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
        positionGPS = coords;
        placerSword();
    },
    (error) => console.error("Impossible de récupérer la position GPS :", error)
);

const flagLoader = new THREE.TextureLoader();
flagLoader.setCrossOrigin('anonymous');



function animate(time) {
  if (earth){
    earth.rotation.y = time / 1000;
  }
  renderer.render( scene, camera );
}


renderer.setAnimationLoop( animate );
