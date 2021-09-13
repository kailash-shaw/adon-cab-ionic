import { Component, OnInit } from '@angular/core';

import { ActivatedRoute, Router } from '@angular/router';



@Component( {
  selector: 'app-vehicles',
  templateUrl: './vehicles.page.html',
  styleUrls: ['./vehicles.page.scss'],
} )
export class VehiclesPage implements OnInit {
  constructor(
    private router: Router,
    public route: ActivatedRoute,


  ) { }

  mobile: any;

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.mobile = this.route.snapshot.paramMap.get( 'mobile' );

    if ( !this.mobile ) {
      this.router.navigate( ['/login'] );
    }
  }


  async onSubmit( type ) {
    return this.router.navigate( [`/vehicle-register/${type}/${this.mobile}`] );

  }

}
