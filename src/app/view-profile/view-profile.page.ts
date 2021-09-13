import {
  Component,
  OnInit
} from '@angular/core';
import {

  AlertController,
  ModalController
} from '@ionic/angular';


import { Router, ActivatedRoute } from '@angular/router';


import { ApiService } from '../services/api.service';


@Component( {
  selector: 'app-view-profile',
  templateUrl: './view-profile.page.html',
  styleUrls: ['./view-profile.page.scss'],
} )
export class ViewProfilePage implements OnInit {
  res: any;
  keepLogin = true;
  loginErr = {
    errStatus: false,
    msg: ''
  };

  slideOpts = {
    initialSlide: 0,
    speed: 400
  };

  validateSubmitBtn = true;

  url: any = 'update-profile';

  vehicleListUrl: any = 'get-user-vehicle-list';


  vehicleList: any = [];


  userInfo: any;


  constructor(

    private activatedRoute: ActivatedRoute,

    private router: Router,

    public alertCtrl: AlertController,

    public modalController: ModalController,

    private api: ApiService,


  ) { }

  async ngOnInit() {
    await this.load();
    await this.userVehicleList();
  }

  async load() {
    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );
  }


  async userVehicleList() {
    await this.api.authApiGetData( `${this.vehicleListUrl}`, true ).then( async ( res: any ) => {
      this.vehicleList = await res.vehicleList;

    },
      err => {
        console.log( 'err', err );
        if ( err.status === 401 ) {
          alert( err.error.message );
          localStorage.clear();
          this.router.navigate( ['/login'] );
        } else {
          alert( 'ngOnInit:=>' + JSON.stringify( err ) );
        }
      } );
  }

  async onSubmit() {
    return this.router.navigate( [`/profile-update`] );
  }
}
